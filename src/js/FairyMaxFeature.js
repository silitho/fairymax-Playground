/*
 * Fairy-Max as a second in-browser engine.
 *
 * The page talks UCI to one engine object. wrap() puts a small router in front
 * of Fairy-Stockfish: every command still reaches Fairy-Stockfish, except "go"
 * and "stop" while Fairy-Max is selected and supports the variant.
 */
(function () {
  const STORAGE_KEY = "InBrowserEngine";
  const VARIANTS = window.fairyground.FairyMaxVariants.variants;

  let selected = "fsf";
  try {
    if (window.localStorage.getItem(STORAGE_KEY) == "fairymax") {
      selected = "fairymax";
    }
  } catch (e) {
    console.warn(e);
  }

  let variant = "chess";
  let chess960 = false;
  let fen = ""; // empty: start position
  let moves = [];
  let search = null;
  let generation = 0;
  let router = null;
  let backend = null; // Fairy-Stockfish
  // Engine of each player while a game runs: {white, black}, each "fsf" or
  // "fmax" (null for no engine). null outside of games.
  let sides = null;

  const supported = () => !chess960 && variant in VARIANTS;
  const active = () => selected == "fairymax" && supported();
  // The engine chosen for a color in the running game, else the one selected
  // for the engine tab.
  const wanted = (color) =>
    sides && color && sides[color]
      ? sides[color]
      : selected == "fairymax"
        ? "fmax"
        : "fsf";

  function colorToMove() {
    const board = newBoard();
    const color = board.turn() ? "white" : "black";
    board.delete();
    return color;
  }

  function usesFairyMax() {
    if (!supported() || !window.ffishlib) {
      return false;
    }
    return wanted(sides ? colorToMove() : null) == "fmax";
  }

  function newBoard() {
    const ffish = window.ffishlib;
    const board = new ffish.Board(
      variant,
      fen || ffish.startingFen(variant),
      false,
    );
    moves.forEach((move) => board.push(move));
    return board;
  }

  const startPlacement = () =>
    window.ffishlib.startingFen(variant).split(" ")[0].split("[")[0];
  const boardHeight = () => startPlacement().split("/").length;

  // Fairy-Max counts the ranks of boards with 10 ranks from 0.
  const rankOffset = () => (boardHeight() == 10 ? 1 : 0);

  const MOVE = /^([a-z])(\d+)([a-z])(\d+)(.*)$/;

  // Converts a move between the page (UCI) and Fairy-Max. The suffix is the
  // promotion or gating piece.
  function toFairyMax(move) {
    const [, f1, r1, f2, r2, suffix] = MOVE.exec(move);
    const letters = VARIANTS[variant].letters || {};
    const offset = rankOffset();
    return (
      f1 + (r1 - offset) + f2 + (r2 - offset) + (letters[suffix] || suffix)
    );
  }

  function fromFairyMax(move) {
    const match = MOVE.exec(move);
    if (!match) {
      return move;
    }
    const [, f1, r1, f2, r2, suffix] = match;
    const letters = Object.entries(VARIANTS[variant].letters || {});
    const own = letters.find(([, other]) => other == suffix);
    const offset = rankOffset();
    return (
      f1 +
      (Number(r1) + offset) +
      f2 +
      (Number(r2) + offset) +
      (own ? own[0] : suffix)
    );
  }

  // WinBoard commands that set up the current position.
  function setupCommands() {
    const { name, edit, letters = {} } = VARIANTS[variant];
    const commands = ["new", "variant " + name, "force"];
    const startFen = window.ffishlib.startingFen(variant);
    if (edit || (fen && fen != startFen)) {
      const [placement, turn] = (fen || startFen).split(" ");
      const pieces = { white: [], black: [] };
      const ranks = placement.split("[")[0].split("/");
      ranks.forEach((row, index) => {
        let file = 0;
        for (const token of row.match(/\d+|[A-Za-z]/g) || []) {
          if (/\d/.test(token)) {
            file += Number(token);
            continue;
          }
          const color = token == token.toUpperCase() ? "white" : "black";
          const letter = token.toLowerCase();
          pieces[color].push(
            (letters[letter] || letter).toUpperCase() +
              String.fromCharCode(97 + file) +
              (ranks.length - index - rankOffset()),
          );
          file++;
        }
      });
      commands.push("edit", "#", ...pieces.white, "c", ...pieces.black, ".");
      if (turn == "b") {
        commands.push("black", "force");
      }
    }
    return commands.concat(moves.map(toFairyMax));
  }

  // Translates a move of Fairy-Max, completes a move of the principal
  // variation (it lacks the promotion piece) and returns null if the move is
  // not legal.
  function legalMove(board, fairyMaxMove) {
    const move = fromFairyMax(fairyMaxMove);
    const legal = board.legalMoves().split(" ");
    if (legal.includes(move)) {
      return move;
    }
    const match = MOVE.exec(move);
    if (!match) {
      return null;
    }
    const base = move.slice(0, move.length - match[5].length);
    if (legal.includes(base + "q")) {
      return base + "q";
    }
    return (
      legal.find((m) => m.startsWith(base) && m.length == base.length + 1) ||
      null
    );
  }

  function parseLimits(command) {
    const value = (key) => {
      const match = new RegExp(`\\b${key} (\\d+)`).exec(command);
      return match ? Number(match[1]) : 0;
    };
    const limits = {
      depth: value("depth"),
      nodes: value("nodes"),
      movetime: value("movetime"),
    };
    const board = newBoard();
    const side = board.turn() ? "w" : "b";
    board.delete();
    const time = value(side + "time");
    if (!limits.movetime && time) {
      limits.movetime = Math.max(
        50,
        Math.min(time / 2, time / 30 + value(side + "inc") * 0.8),
      );
    }
    return limits;
  }

  function start(command) {
    abort();
    const limits = parseLimits(command);
    const playing = limits.depth || limits.nodes || limits.movetime;
    const input = setupCommands()
      .concat([
        // Varied play in games, repeatable scores in analysis.
        ...(playing ? ["random"] : []),
        "sd " + Math.min(limits.depth || 28, 28),
        "st 1000000",
        "post",
        "go",
        "",
      ])
      .join("\n");
    const current = {
      id: ++generation,
      command,
      worker: new Worker("./lib/fairymax.worker.js"),
      board: newBoard(),
      best: null,
      expired: false,
      started: performance.now(),
    };
    search = current;
    if (limits.movetime) {
      current.timer = window.setTimeout(() => {
        current.expired = true;
        if (current.best) {
          finish(current, current.best);
        }
      }, limits.movetime);
    }
    current.worker.onerror = (event) => {
      router.emit("info string Fairy-Max failed: " + event.message);
      finish(current, current.best);
    };
    current.worker.onmessage = (event) => {
      if (current != search) {
        return;
      }
      if (event.data.error) {
        router.emit("info string Fairy-Max failed: " + event.data.error);
      } else if (event.data.done) {
        finish(current, current.best);
      } else {
        readLine(current, event.data.line, limits);
      }
    };
    current.worker.postMessage(input);
  }

  function readLine(current, line, limits) {
    if (/^(Illegal move|Error)/.test(line)) {
      fallBack(current);
      return;
    }
    const played = /^move (\S+)/.exec(line);
    if (played) {
      finish(current, legalMove(current.board, played[1]) || current.best);
      return;
    }
    const info = /^\s*(\d+)\s+(-?\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(line);
    if (!info) {
      return;
    }
    const [, depth, score, centiseconds, nodes, pv] = info;
    const line_moves = pv.trim().split(/\s+/);
    const first = legalMove(current.board, line_moves[0]);
    if (!first) {
      return;
    }
    current.best = first;
    let evaluation;
    if (Math.abs(score) >= 100000) {
      const mate = Math.max(1, Math.abs(score) - 100000);
      evaluation = "mate " + Math.sign(score) * mate;
    } else {
      evaluation = "cp " + Math.round((score * 100) / VARIANTS[variant].pawn);
    }
    const time = Math.max(1, Math.round(performance.now() - current.started));
    router.emit(
      `info depth ${depth} seldepth ${depth} score ${evaluation}` +
        ` nodes ${nodes} nps ${Math.round((nodes * 1000) / time)}` +
        ` time ${time}` +
        ` pv ${[first, ...line_moves.slice(1).map(fromFairyMax)].join(" ")}`,
    );
    if (current.expired || (limits.nodes && Number(nodes) >= limits.nodes)) {
      finish(current, current.best);
    }
  }

  function close(current) {
    window.clearTimeout(current.timer);
    current.worker.terminate();
    current.board.delete();
    search = null;
  }

  function abort() {
    if (search) {
      close(search);
    }
  }

  function finish(current, move) {
    if (current != search) {
      return;
    }
    if (!move && current.board.legalMoves()) {
      fallBack(current);
      return;
    }
    close(current);
    router.emit("bestmove " + (move || "(none)"));
  }

  // Fairy-Max differs from the page's rules in a few rare positions. If it has
  // no legal move there, Fairy-Stockfish takes over this search.
  function fallBack(current) {
    close(current);
    router.emit(
      "info string Fairy-Max cannot play this position, using Fairy-Stockfish",
    );
    backend.postMessage(current.command);
  }

  // "stop" answers with the best move so far, like a UCI engine. The answer is
  // dropped if a new search has started in the meantime.
  function stop() {
    if (!search) {
      return;
    }
    const { id, best } = search;
    close(search);
    window.setTimeout(() => {
      if (generation == id) {
        router.emit("bestmove " + (best || "(none)"));
      }
    }, 0);
  }

  function track(command) {
    let match = /^setoption name UCI_Variant value (\S+)/.exec(command);
    if (match) {
      variant = match[1];
    }
    match = /^setoption name UCI_Chess960 value (\S+)/.exec(command);
    if (match) {
      chess960 = match[1] == "true";
    }
    match = /^position (?:startpos|fen (.*?))(?: moves(.*))?$/.exec(command);
    if (match) {
      fen = (match[1] || "").trim();
      moves = (match[2] || "").trim().split(/\s+/).filter(Boolean);
    }
  }

  function wrap(stockfish) {
    const listeners = new Set();
    backend = stockfish;
    router = {
      get FS() {
        return stockfish.FS;
      },
      addMessageListener(listener) {
        listeners.add(listener);
        stockfish.addMessageListener(listener);
      },
      removeMessageListener(listener) {
        listeners.delete(listener);
        stockfish.removeMessageListener(listener);
      },
      emit(line) {
        listeners.forEach((listener) => listener(line));
      },
      postMessage(command) {
        track(command);
        if (/^go\b/.test(command)) {
          if (usesFairyMax()) {
            start(command);
            return;
          }
          abort();
        } else if (command == "stop" || command == "ucinewgame") {
          stop();
        }
        stockfish.postMessage(command);
      },
    };
    return router;
  }

  window.fairyground = window.fairyground || {};
  window.fairyground.FairyMaxFeature = {
    wrap,
    supported,
    active,
    selected: () => selected,
    engineName: (color) =>
      supported() && wanted(color) == "fmax" ? "Fairy-Max" : "Fairy-Stockfish",
    setSides(value) {
      sides = value;
    },
    select(engine) {
      if (router) {
        router.postMessage("stop");
      }
      selected = engine == "fairymax" ? "fairymax" : "fsf";
      try {
        window.localStorage.setItem(STORAGE_KEY, selected);
      } catch (e) {
        console.warn(e);
      }
    },
  };
})();
