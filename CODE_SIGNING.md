# Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

This is the official source repository: [schmidorga-coder/us-vs-iran-chess](https://github.com/schmidorga-coder/us-vs-iran-chess).

**Status:** an application to the SignPath Foundation open-source programme is being prepared. Windows installers published so far are **not** code-signed. Until SignPath has approved the project and the signing step in the release workflow is enabled, Windows SmartScreen may warn that the publisher is unknown. This page already uses the required attribution and role list so reviewers can see how signing will work.

Signed Windows files will show **SignPath Foundation** as the publisher, because the certificate is issued to the foundation, not to this project.

## What will be signed

Once signing is enabled, only the Windows NSIS installer built from this repository:

- `US-Iran-Chess-Setup-<version>.exe`

is submitted to SignPath. The installer packages `game.html` (the offline game), `latest.json`, the icon, a short README and the font licence texts. Those payload files are not Windows PE binaries.

The following are not signed with this project's SignPath subscription:

- The uninstaller (`Uninstall.exe`), which NSIS generates on the user's PC at install time.
- Upstream Open Source components bundled inside `game.html`, including the Stockfish 10 engine as the asm.js build from [stockfish.js](https://github.com/nmrugg/stockfish.js). That engine is documented in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) and is not a Windows executable.
- Local or unofficial builds, pull-request artifacts, and copies of the installer built outside GitHub Actions.

## Build and approval

1. The installer is built from the source in this repository by the GitHub Actions workflow [`.github/workflows/build-installer.yml`](.github/workflows/build-installer.yml), on GitHub-hosted runners only.
2. The workflow rebuilds `game.html` from source (`npm ci` and `npm run build`) and then runs `tools/build-installer.sh` (NSIS).
3. The unsigned installer is uploaded as a GitHub Actions artifact and, once SignPath is connected, submitted through [SignPath's GitHub integration](https://docs.signpath.io/trusted-build-systems/github). SignPath verifies that the artifact came from this repository and workflow (origin verification).
4. Every release signing request must be approved manually by an approver listed below. The CI token is a submitter only and must not have approval rights.
5. The private key never leaves SignPath's HSM. This project does not store a code-signing certificate or private key.

## Team roles

This is a single-maintainer project. [Stefan Andres](https://github.com/schmidorga-coder) holds all three roles:

| Role | Members |
| --- | --- |
| Committers (authors trusted to modify the source without an additional review) | [Stefan Andres](https://github.com/schmidorga-coder) (`@schmidorga-coder`) |
| Reviewers (review changes proposed by people who are not committers, including pull requests) | [Stefan Andres](https://github.com/schmidorga-coder) |
| Approvers (approve each signing request) | [Stefan Andres](https://github.com/schmidorga-coder) |

External contributions are accepted only through pull requests and are reviewed by the maintainer before merge. The maintainer also reviews the commit, workflow run and artifact of each signing request in SignPath before approving it.

## Privacy

This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

In practice:

- The game is designed to run fully offline. It has no analytics, advertising or tracking. Settings, saved games, statistics and the crash log stay in the browser's local storage on the player's computer.
- An optional in-game update check only reads a local `latest.json` next to the game (a `file://` or `localhost` URL). It does not contact a network server, and it never downloads or installs an update by itself.
- Online play is opt-in. A peer-to-peer match uses WebRTC only after the player starts one. Ranked or room play talks only to a server address the player enters. The optional Node.js relay in `server/` is not part of the Windows installer and is not started by it.

The same privacy text is shown in the game under Settings → Privacy.

## Verifying a signed installer

After signing is enabled, you can check a downloaded installer in PowerShell:

```powershell
Get-AuthenticodeSignature .\US-Iran-Chess-Setup-<version>.exe | Format-List Status, SignerCertificate
```

The signer should be **SignPath Foundation**, and `Status` should be `Valid`.
