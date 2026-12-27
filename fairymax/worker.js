/* Runs one Fairy-Max search. The message holds the WinBoard commands for the
   engine; every output line of the engine is posted back. */
self.onmessage = (event) => {
  const input = event.data;
  let pos = 0;
  createFairyMax({
    stdin: () => (pos < input.length ? input.charCodeAt(pos++) : null),
    print: (line) => self.postMessage({ line }),
    printErr: () => {},
  }).then((engine) => {
    try {
      engine._run_engine();
    } catch (e) {
      if (e.name !== "ExitStatus") {
        self.postMessage({ error: String(e) });
      }
    }
    self.postMessage({ done: true });
  });
};
