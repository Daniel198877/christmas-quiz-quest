# Christmas Quiz Quest

A 3D winter fantasy trivia board game for 2 to 6 players, each on their own phone. It can be played in English, Spanish, Dutch and German.

## Play

One player opens the page, creates a game and shares the invite link or the 4-letter code. No phone is in charge: every phone keeps a full copy of the game, so anyone can drop out, reload or come back and keep their seat. "Pass and play" needs only one phone.

## Put it online

It is a plain static site with no build step. On GitHub, open Settings → Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

To try it locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Files

- `index.html`: rules and screens
- `net.js`: online play. Phones exchange encrypted messages through several public MQTT relays at the same time.
- `world3d.js`: the 3D world (three.js, loaded from jsDelivr)
- `audio.js`: music and sound effects
- `i18n.js`: translations of the interface
- `questions.json`, `q.es.json`, `q.nl.json`, `q.de.json`: the questions. All four files must keep the same order.
