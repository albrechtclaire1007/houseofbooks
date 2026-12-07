# House of Books — We Chase Shadows

Unofficial book-club game, inspired by House of Games. Five rounds, examples, scorekeeping and private presenter controls. Contains plot spoilers. No BBC font files or broadcast material included.

## Recommended: Mac + iPad on the same Wi-Fi

1. Download this repository as a ZIP and unzip it, or use the supplied ZIP.
2. Add your licensed fonts to `fonts/` (see below).
3. Double-click `Start.command` on the Mac. Python 3 is required. If blocked by macOS, follow the Terminal instructions in `README.txt`.
4. Open the public display on the Mac and connect it to your TV.
5. Enter the controller address printed in Terminal into Safari on your iPad. Keep Terminal open.
6. Enter players' names, save, and start. Scores are saved locally in `session.json` (excluded from Git).

The local server is for a trusted home network only. The presenter endpoint is not password-protected. Do not expose it to the internet. This option is recommended for the actual book club.

## Optional: GitHub Pages (no Python server)

Create a repository, upload the contents of this folder to its root, and enable Pages from your main branch / root in Settings → Pages. Open the Pages URL; it opens the TV view. Add `?mode=host` to that URL on the iPad (or follow the Host link in the pairing panel). On the Mac use `?mode=display`.

For a same-device preview, open both pages in separate tabs in the same browser profile. They sync automatically via BroadcastChannel/localStorage.

For two devices:

1. Open the Device pairing panel on both devices, and keep both on the same Wi-Fi.
2. On the iPad choose **Create host code**. Copy the code to the Mac using a private note/message.
3. On the Mac paste it into the TV pairing panel and choose **Create reply**. Copy its reply back to the iPad.
4. Paste the reply into the iPad's panel and choose **Connect reply**. When paired, close the panel on the Mac. The host can control the TV. Reloading or closing a tab requires pairing again; the host's score state persists in its browser.

This mode uses direct WebRTC with no signalling server or relay. Certain networks, Safari permissions and device configurations may prevent pairing. Real two-device pairing has not been tested here. If it fails, use the local Mac server above. Do not use the GitHub Pages mode on a network that cannot establish a direct connection.

**Privacy:** GitHub Pages publishes the files, including `game.json` and all answers. The public display hides unrevealed answers in normal use, but someone who browses the repository can read them. Don't publish private information, licensed assets without permission, or contestant photos without consent. Keep a private local copy if you want to avoid this. The GitHub Pages mode saves scores in your host browser, not in the repository.

## Fonts

Put licensed web fonts into `fonts/`, using one of these extensions: `.woff2`, `.ttf` or `.otf`.

- `BBCReithSans-Regular.woff2`
- `BBCReithSans-Bold.woff2`
- `BBCReithSans-ExtraBold.woff2`

The CSS supports the same base names with the other extensions. If fonts are unavailable, installed Reith fonts or standard sans-serif fallbacks are used. Only upload fonts to GitHub if permitted by your licence. No fonts are bundled.

## Future players

`players/` is reserved for photos. Enter names in the host console today; photo integration will be added when you supply the portraits. `assets/host-logo.svg` contains the host portrait emblem. The original selfie is not bundled.

The reusable question pack is `game.json`. See `README.txt` for the detailed round instructions and research sources. Book questions rely on published summaries, not full-text verification.
