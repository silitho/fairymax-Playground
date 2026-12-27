# fairyground with Fairy-Max

This repository is a fork of [fairy-stockfish/fairyground](https://github.com/fairy-stockfish/fairyground). It is not the official Fairy-Stockfish playground; all credit for fairyground goes to its authors.

This fork is deployed at [fairymax-playground.silitho.workers.dev](https://fairymax-playground.silitho.workers.dev).

## What this fork adds

- **Fairy-Max as a second in-browser engine.** [Fairy-Max](https://github.com/silitho/fairymax) 5.0b-2 by H.G. Muller, compiled to WebAssembly. Select it in the **Engine** tab for analysis, or choose it per color in the **New game** dialog, for example for an engine match between Fairy-Max and Fairy-Stockfish. It plays 34 variants, listed below.
- **More variants in the picker.** 17 variants of Fairy-Max that Fairy-Stockfish does not have built in are added as definitions; Fairy-Stockfish plays them too. The category **Fairy-Max** of the picker lists all 34 variants Fairy-Max plays.
- Limits of Fairy-Max compared to Fairy-Stockfish: one analysis line, no skill level, threads or hash settings, and it always promotes to the same piece itself (in chess: a queen).
- A link to the Fairy-Max source code on the **Resources** page.
- The GitHub buttons point to this repository.

## Variants Fairy-Max plays

The names are those of the variant picker.

- **Built into Fairy-Stockfish:** chess, nocastle, shatranj, asean, makruk, cambodian, ai-wok, courier, knightmate, berolina, kingofthehill, losalamos, capablanca, gothic, janus, seirawan, spartan.
- **Added by this fork** (listed under Fairy-Max only): Great Shatranj, Charge of the Light Brigade, Roman Chess, Capablanca Chess 10x10, Mexican Chess, and Chess with Different Armies in all 12 pairings of FIDE, Clobberers, Nutters and Rookies.

Not supported:

| Variant in Fairy-Max | Why |
| --- | --- |
| grande-acedrex | 12x12 board and bent sliders, beyond Fairy-Stockfish |
| falcon | the Falcon may take any of three paths, which the variant definitions cannot express |
| cylinder | the left and right board edges are connected |
| bifurcator | sliders split at the first own piece |
| ciccolini | needs a dabbaba rider, which this Fairy-Stockfish build does not move correctly |
| team-mate | has pieces the variant definitions cannot express |
| almost-wildebeest | 11x10 board with castling over two to four squares |
| super | the extra pieces are not in the start position of Fairy-Max, so it would be plain chess |

Fischer random is always played by Fairy-Stockfish.

The rules of the page decide which moves are legal. Differences to Fairy-Max:

- In the Different Armies pairings with the Clobberers, the Clobberers cannot castle long, because Fairy-Stockfish cannot give the two sides different castling squares.
- In a few rare positions Fairy-Max judges a move differently. If it has no legal move to play, Fairy-Stockfish moves instead and the engine output says so.

Details on the engine and how to rebuild it: [fairymax/README.md](fairymax/README.md).

The rest of this README comes from fairyground.

## About fairyground

This is an attempt to have a simple demo and playground for [Fairy-Stockfish](https://github.com/ianfab/Fairy-Stockfish) in the browser, using its [WebAssembly port](https://github.com/ianfab/fairy-stockfish.wasm), its [ffish.js](https://www.npmjs.com/package/ffish-es6) library, and the graphical [chessgroundx](https://github.com/gbtami/chessgroundx) library. It is based on the [demo for Fairy-Stockfish WASM](https://github.com/ianfab/fairy-stockfish-nnue-wasm-demo) and [ffish-test](https://github.com/thearst3rd/ffish-test).

The original fairyground is deployed at: [https://play.fairy-stockfish.org/](https://play.fairy-stockfish.org/)

The site is a progressive web app with a responsive layout for desktop and mobile: it can be installed from the browser ("Install app" / "Add to home screen") and keeps working offline once the engine and assets have been cached. The user interface is styled by `public/assets/app.css`; Most UI themes in `public/assets/theme-ui-*.css` only override its design tokens, but some UI themes contains extra styles like gradients which will have extra contents.

## Usage

To get a one-click-to-run version, you can download the executables in the [Latest Build Actions](https://github.com/silitho/fairymax-Playground/actions?query=workflow%3ACI+event%3Apush+branch%3Amain) section. (Requires logging in to GitHub)

The artifacts may be expired if the latest build happened long ago. In this case please raise an issue to tell maintainers of this repository to re-run build actions.

## Usage (Developers)

_**Installation**_ and _**Run Application**_ show the process to install a development environment.

_**Build with custom Fairy-Stockfish**_ shows the process on how to use Fairy-Stockfish with your code changes in fairyground.

### ◎ Installation

#### ⊙ Prerequisites

Install [Node.js](https://nodejs.org/en/download) first.

#### ⊙ Setup

1. Open your console and switch the working directory to this directory (the directory that contains this README). All of the following commands should be executed in this console.

2. Install dependencies

```bash
npm install
```

3. Bundle JavaScript

##### -- Linux/macOS

```bash
# Build once (for end users)
npm run build

# Build once (for developers, faster build without file compression & mangling)
npm run debug-build

# or, continuously run in background and watch for changes (for developers)
npm run watch-build
```

##### -- Windows

```batch
:: Build once (for end users)
npm run buildwithcmd

:: Build once (for developers, faster build without file compression & mangling)
npm run debug-buildwithcmd

:: or, continuously run in background and watch for changes (for developers)
npm run watch-build
```

### ◎ Run Application

1. Open your console and switch the working directory to this directory (the directory that contains this README). All of the following commands should be executed in this console.

2. Start server (Choose one of the following commands)

```bash
#Static website, no back end required. This can be accessed remotely.
npm run serve

#Enable binary engine loading feature. Can be only accessed on local host.
node server.js
```

3. Then, browse to http://localhost:5000 (Static website) or http://localhost:5015 (Enable binary engine loading feature)

Enjoy!

### ◎ Build with custom Fairy-Stockfish

If you want to use fairyground to test your experimental Fairy-Stockfish build, please follow these steps:

1. Download (If you haven't) and make changes to Fairy-Stockfish repository (https://github.com/fairy-stockfish/Fairy-Stockfish/).

2. Download (If you haven't) and make corresponding changes to Fairy-Stockfish WebAssembly repository (https://github.com/fairy-stockfish/fairy-stockfish.wasm/).

3. Build ffish.js and Fairy-Stockfish WebAssembly. See following guides to know how to build them:

- **ffish.js**: https://github.com/fairy-stockfish/Fairy-Stockfish/tree/master/tests/js#compile-in-docker
- **Fairy-Stockfish WebAssembly**: https://github.com/fairy-stockfish/fairy-stockfish.wasm/tree/nnue/src/emscripten#buildrun-in-docker

4. Go to fairyground root directory (The directory containing this README), run `npm install` (If you have already executed `npm install`, you can skip this step).

5. Go to `<fairyground root directory>\node_modules`, locate `ffish_es6` and `fairy-stockfish-nnue.wasm` directory.

6. Perform following file replacement actions:

- Replace all things in `ffish_es6` with all things in `<your downloaded Fairy-Stockfish repository>\tests\js` (ffish.js build output)
- Replace all things in `fairy-stockfish-nnue.wasm` with all things in `<your downloaded Fairy-Stockfish WebAssembly repository>\src\emscripten\public` (Fairy-Stockfish WebAssembly build output)

7. Go to fairyground root directory (The directory containing this README), open your console and run `npm run build` (Linux/macOS) or `npm run buildwithcmd` (Windows).

8. Run `node server.js` in the console, and then go to [http://localhost:5015](http://localhost:5015).

9. The page displayed now is using your version of Fairy-Stockfish, and you can begin your test.

## Supported Browsers

### Full Support

- Google Chrome
- Microsoft Edge
- Mozilla Firefox

### Limited Support

- Apple Safari

### No Support

- Microsoft Internet Explorer
- Opera Browser
- Brave Browser

Support for browsers not mentioned above are not clear. You need to check it yourself.

## Run Engines Remotely

> [!WARNING]
> All binary engine loading features are experimental

The definition of the terms used in this section:

*__Server__*: The computer that runs the fairyground server (a console application) and the binary engines.

*__Client__*: The computer that runs the browser and the UI (a graphical user interface, GUI).

You will need to use port forwarding (local forwarding) to forward one of the open port on the client to the port that the server listens. Any software that provides port forwarding is OK. In this guide we use SSH as the tool for instance.

This requires the server to install a SSH server and allows port forwarding. If the server runs Windows, You can install [OpenSSH For Windows](https://github.com/PowerShell/Win32-OpenSSH/releases).

For example, the server is running at http://192.168.1.10:5015 (which means IP: 192.168.1.10, Port: 5015), and then the WebSocket Server will be launched at ws://192.168.1.10:5016 (which means IP: 192.168.1.10, Port: 5016, the port of WebSocket server will be port of HTTP +1), while 2 of the open ports on the client are 9999 and 10000, then the command would be:

```
ssh -g -f -N -L 9999:192.168.1.10:5015 192.168.1.10
ssh -g -f -N -L 10000:192.168.1.10:5016 192.168.1.10
```

You need to build two connections, 9999 for HTTP and 9999 + 1 = 10000 for WebSocket in order to make it work.

Then browse to http://localhost:9999 on the client and if you see \<Engine Management\> button it works. Note that all the paths are paths *__on the server__*, *__NOT__* the path on the client. The binary executables of the engines need to be placed at respective paths *__on the server__*.

## Run External Binary Engines In Online Versions

> [!WARNING]
> All binary engine loading features are experimental

The definition of the terms used in this section:

*__Webpage Server__*: The computer that provides the webpage of fairyground. It is the server specified in the URL. For example, https://play.fairy-stockfish.org

*__Engine Server__*: The computer that runs the fairyground server (a console application) and the binary engines. For example, http://localhost:5015

*__Client__*: The computer that runs the browser and the UI (a graphical user interface, GUI).

Note: If the engine server and the client are on different computers, please refer to the [previous chapter](https://github.com/silitho/fairymax-Playground#run-engines-remotely) when doing step 4. This guide assumes that the engine server and the client are on the same computer.

Steps to connect external binary engines:

1. Type the address of the *__webpage server__* in the browser and go to it. You will see the webpage of fairyground.
2. Run fairyground server. It will be the *__engine server__*. (run `node server.js` in the console or run the executable if you downloaded the release)
3. Check the *__WebSocket__* port of the engine server. By default it is 5016.
4. Click \<CONNECT\> button at the top of the page. In the prompt dialog, enter the *__WebSocket__* port of the *__engine server__*. (If the engine server and the client are on different computers, you need to use port forwarding to make this work. See [previous chapter](https://github.com/silitho/fairymax-Playground#run-engines-remotely))
5. If connected, you will see \<Engine Management\> button. Click it to load your engines.  Note that all the paths are paths *__on the engine server__*, *__NOT__* the path on the client. The binary executables of the engines need to be placed at respective paths *__on the engine server__*.

## Make A Release

See [README.md](./release_make/README.md)

# Attribution

See [COPYING.md](COPYING.md)
