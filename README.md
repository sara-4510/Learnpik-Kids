# Learnpik Kids

Start with [index.html](index.html). Open it in a browser, or run the following from the repository root with Python 3.

```sh
python -m http.server 8001 --bind 127.0.0.1 --directory kids
```

Open [Kids](http://127.0.0.1:8001/). On Windows you can use `py` in place of `python`. No npm install is needed.

## Where to edit

Open `index.html` to play offline. Use `server.cjs` for optional local HTTP preview.

| Folder | Contents |
| --- | --- |
| `styles/` | Dashboard, welcome, maps and game layouts |
| `scripts/` | Profiles, navigation, scoring, story data and activities |
| `assets/worlds/` | Illustrated game backgrounds |
| `assets/adventures/` and `assets/stars/` | Original friends, effects and guides |
| `tools/` | Optional Windows speech builder |

Choose a buddy and submit the profile to hear the greeting. Tap the buddy to hear it again. The profile menu lets you change the sound setting, edit your profile or log out. Logging out clears the active profile and keeps shared game progress.

## Playing the games

Each game has six replayable levels of five missions. Tap the character to repeat the story, then choose a gold stop. Finish a level to unlock the next one. The map button leaves an unfinished level. Memory Match counts each pair as one mission. Counting Stars pauses the clock during launches. The other games use the same local scoring rules as Bubble ABC. A device-local English voice reads the new stories when available.

## Start and play Bubble ABC

Open the page, choose an age and pick a buddy. The age cards speak on selection and keyboard focus. Leave the nickname blank to play as Explorer. Change age through Edit profile. Games, Favourites, My Stars and Surprise Me use the game's inclusive age range. Changing age hides unsuitable games without erasing favourites or scores.

Bubble ABC opens with Pip’s story. Tap Pip to dance or pop a floating letter. Choose Let’s help Pip to open the island map. Tap the gold level. Each mission asks for three matching letters in either case and advances automatically. After five missions the result stays open until you select Next level. Pip swims along the route between levels. Tap Pip or the star total to celebrate. After the sixth swim, Pip dances at home and thanks you. Dashboard returns to Games. Green stops replay completed levels.

## Scores and voices

For server-side scoring with Node.js installed, run `node kids/server.cjs` from the repository root and open [Kids](http://127.0.0.1:8001/). No packages are needed. The local server accepts five mission durations in milliseconds at `POST /api/bubble-score`. Opening the HTML file directly or using a static host runs the same rules locally. The server receives durations only and does not store data.

| Active time per mission | Stars |
| --- | --- |
| Up to 8 seconds | 5 |
| Over 8 through 12 seconds | 4 |
| Over 12 through 18 seconds | 3 |
| Over 18 through 25 seconds | 2 |
| Over 25 seconds | 1 |

There is no timeout. Transitions, hidden tabs and help dialogs do not count. The dashboard adds the best score from each completed level, up to 150 stars per game. Older completed levels keep their five stars and can be replayed. Stars, best times, settings, favourites and the optional profile are shared locally in this browser. Opening a different file path or server may use separate browser storage.

Age numbers and pre-recorded game guides use higher-pitched local recordings. Spoken questions and the turtle story prefer an installed child voice, then use a higher-pitched local English voice if available. On devices without one, story prompts still appear as text. Sound controls apply to all voices.

## Checks before review

- Try all ages, change the buddy, and check the greeting with and without a nickname.
- Finish five Bubble ABC missions. Check the stopped time and celebration. Choose Next level and check the highlighted level after a reload. Replay the first level and check that the best time is kept.
- Try a wrong bubble and a hint, open help, then close it with Escape. Check that the game resumes with the same mission and elapsed time.
- Verify the other adventures still have their original stars and Next mission button.
- Start a game, answer a question, and return to Games.
- Mark a favourite and find it in Favourites. Check My Stars after finishing a game.
- Turn sound off and confirm the instructions still make sense.
- Open Grown-ups and close it with the keyboard.
- Keep game IDs stable when changing titles. Existing bookmarks and saved progress may depend on them.

Keep new assets in this folder. Ask the maintainer before changing another app.
On Windows, run tools/Build-Pip.ps1 with Windows PowerShell and Microsoft Zira Desktop installed to generate assets/pip.js. This supplies additional welcome and Bubble ABC lines while keeping the original age and adventure clips. Reload the page after generating it. Without the pack the original recordings and local browser voices remain available.
