# Fairy-Max for Fairyground

[Fairy-Max](https://github.com/silitho/fairymax) (version 5.0b-2) by H.G. Muller,
compiled to WebAssembly as a second in-browser engine next to Fairy-Stockfish.
`fairymax.c` and `fmax.ini` are unchanged copies; see `copyright` (public domain,
later changes CC0) and `licenses.txt` (runtime code in the build).

Select it in the Engine tab for analysis; in the
"New game" dialog each color has its own engine choice. It plays standard chess and Capablanca chess; for
every other variant and for Fischer random Fairy-Stockfish is used.

`src/js/FairyMaxFeature.js` translates the UCI commands of the page into the
WinBoard commands of Fairy-Max and starts one Web Worker per search.

Limits compared to Fairy-Stockfish: one line only (no MultiPV), no skill level,
threads or hash settings, always promotes to a queen, and the hash table is not
kept between moves. It does not need SharedArrayBuffer.

Rebuild after changing the sources: `sh fairymax/build.sh`.
