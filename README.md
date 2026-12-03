# letter-lanes

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jakadul/letter-lanes/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jakadul/letter-lanes/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letter Lanes is word bowling.** Ten pins stand at the end of a neon-lit lane, and every pin carries a letter.
Spell a word with those letters and roll it: every pin you spelled falls. Your second ball must spell a word from
the pins left standing. Use all ten letters in one word for a **strike**; clear the whole leave with your second
word for a **spare**. It is scored like real tenpin, ten frames, bonus balls in the tenth, against a league of rival
bowlers who play the very same racks.

![Frame 4: GROUND is spelled, and the leave read says P L A Y can be spared](screenshots/1-cover.jpg)

## How to play

| Key | What it does |
| --- | --- |
| `A`–`Z` (or click a pin) | spell: the pin with that letter lights up and gets its number |
| `Enter` | roll the word (or go on to the next frame) |
| `Backspace` | take back the last letter |
| `Space` | shuffle the letters around the standing pins |
| `Tab` | ask the coach (three tips a game) |
| `Esc` | throw a gutter ball when nothing fits |

- **Every rack hides a strike word.** The ten letters are always one ten-letter word, scattered over the deck:
  PLAYGROUND, LIGHTHOUSE, SKATEBOARD, DICTIONARY. Find it and the whole deck goes down.
- **Read the leave.** While you spell your first ball, the *leave read* panel shows the pins your word would leave
  standing and whether one word can still use all of them: green **SPAREABLE** or red **SPLIT**. A long first word
  is worth nothing if it leaves Q, K and R behind.
- **The frame reveal.** After each frame the hidden strike word is shown, with a pro's spare line (WATER then MELON)
  and what your rival rolled on the same rack.
- **The Thursday league.** Beat Sunday Dot, Gutterball Gus, Marge "The Mangle", Professor Quill and finally the
  Pinsetter itself; each win unlocks the next rival. Their averages run from 100 to 220.
- **Daily lane.** Everyone gets the same twelve racks each day; open bowling racks a random lane.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

No install, no build step, no network: `game/` is plain HTML, CSS and ES modules. `node main.ts` is the make.fun
program that hands the game in (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` to run it locally), and
`python3 tools/capture_shots.py` retakes the screenshots from the live game (`shots.json` lists the scenes).

## How it is built

| Path | Job |
| --- | --- |
| `game/src/match.js` | one night at the lanes: spelling, rolling, the coach, reveals, the final card |
| `game/src/bowler-game.js` | one bowler's frames, balls, standing pins and tenth-frame bonus racks |
| `game/src/scoring.js` | tenpin scoring and the marks a scoreboard prints |
| `game/src/racks.js`, `strike-words.js` | racking each frame from a hand-picked ten-letter strike word |
| `game/src/dictionary.js`, `letter-bag.js`, `solver.js` | the word book, letter counting, and reading leaves and spare lines |
| `game/src/rival-bowler.js`, `league-roster.js` | the five house bowlers and how each one plays a rack |
| `game/src/lane-view.js`, `lane-paint.js`, `pin-art.js`, `ball-art.js`, `pin-physics.js`, `sparks.js` | the canvas lane, pins, ball and crash |
| `game/src/scoreboard.js`, `leave-read.js`, `word-tray.js`, `frame-card.js`, `rival-card.js`, `word-log.js` | the panels around the lane |
| `game/src/title-screen.js`, `frame-reveal.js`, `final-card.js`, `banner.js` | the screens that pop up over it |
| `game/src/shots.js` | the screenshot scenes, staged from real game states (`?shot=cover`) |

## Credits

- Word list: ENABLE (Enhanced North American Benchmark Lexicon), public domain.
- House words for the rivals and the coach: the ENABLE words that SCOWL lists at size 40 or below.
  SCOWL is Copyright 2000-2018 Kevin Atkinson; its full notice is in `game/vendor/SCOWL-LICENSE.txt`.
- Fonts: Bungee, Righteous, Nunito and Pacifico, under the SIL Open Font License (`game/fonts/OFL-*.txt`).
- Everything else (code, pin and lane art, sounds made with WebAudio) is in this repository under the MIT License.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jakadul&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
