# Christmas Quiz Quest

A 3D winter fantasy trivia board game for 3 to 6 players, each on their own phone. It can be played in English, Spanish, Dutch and German.

## Play

The host opens the page, creates a game and shares the invite link or the 4-letter code. The host's phone runs the game, so keep its page open and its screen on. "Pass and play" needs only one phone.

## Put it online

It is a plain static site with no build step. On GitHub, open Settings → Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

To try it locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Files

- `index.html`: rules and screens
- `net.js`: phone-to-phone play over WebRTC. The public PeerJS service introduces the phones to each other.
- `world3d.js`: the 3D world (three.js, loaded from jsDelivr)
- `audio.js`: music and sound effects
- `i18n.js`: translations of the interface
- `questions.json`, `q.es.json`, `q.nl.json`, `q.de.json`: the questions. All four files must keep the same order.
