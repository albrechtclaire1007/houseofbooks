HOUSE OF BOOKS — WE CHASE SHADOWS
Unofficial fan-made book club game. Spoilers throughout.

1. Unzip the folder on your Mac. Double-click Start.command. If macOS blocks it,
   open Terminal, type "cd " (including the space), drag the extracted folder
   onto the Terminal window, press Return, then run: python3 server.py
   Requires Python 3, no third-party packages. Keep Terminal open.
2. The TV screen opens in your browser: http://localhost:8765/display
   Mirror or extend your Mac to the TV with AirPlay or HDMI. Go full screen
   with the browser's full-screen control (or the faint button at top right).
3. Connect the iPad to the same Wi-Fi. In Safari, enter the iPad controller
   address printed in Terminal, e.g. http://192.168.1.20:8765/host
   (Use YOUR printed address, not the example.) If it does not connect, check
   Mac firewall settings, local-network permission, and Wi-Fi client isolation.
4. Add names (one per line), Save players, then Start round 1.
   Each round has rules, a playable practice example, and 5–6 prompts.
   Tap Reveal answer only when ready. Practice scores are disabled.
   Use physical buzzers; manually award points on the iPad.
5. The Rich List: use notebooks. Each player writes one correct answer.
   Duplicate answers receive no points. You decide borderline answers.
6. Between the Lines is a discussion break; no points.
7. Answer Smash: +2 correct, -1 incorrect (book-club variation).
8. Leaderboards and final winner screen are automatic at round boundaries.
   A tie displays joint winners. Scores persist in session.json on the Mac.
   Reloading a screen reconnects to the saved game; Reset clears it.

Security: local trusted home network only. The public display API does not
include hidden answers, but the host URL is not password-protected. Do not
share the controller address with guests or expose the server to the internet.

Question pack: game.json. Edit text/questions in that file while the server is
stopped; restart afterward. Round types: highlow, rhyme, rich, discussion, smash.
Answer Smash uses simple illustrated/emoji hints plus two written clues for
accessibility, rather than photographs of people. All examples are unscored.
No BBC logo, theme music or copyrighted broadcast footage is included.

Question research (contains spoilers):
https://www.supersummary.com/we-chase-shadows/summary/
https://www.jenryland.com/we-chase-shadows-plot-summary-spoilers-character-list/
https://www.penguinrandomhouse.com/books/797879/we-chase-shadows-by-richard-osman/
Round formats: https://en.wikipedia.org/wiki/House_of_Games
The Rich List: https://house-of-games.fandom.com/wiki/The_Rich_List
Book-specific answers were checked against available summaries, not the full novel.
