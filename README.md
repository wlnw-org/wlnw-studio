<p align="center"><img src="app/public/logo.svg" width="96" alt="Wildlife Network logo" /></p>

# Wildlife Network Studio

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/wlnw-org/wlnw-studio/badge)](https://scorecard.dev/viewer/?uri=github.com/wlnw-org/wlnw-studio)

A free desktop app for wildlife researchers with more recordings than time. Point it at a drive of recordings; it finds
the species on your own computer, helps you check them in minutes, and exports them for GBIF or publishes them to
[Wildlife Network](https://wlnw.org).

- **Process locally.** WAV, FLAC, MP3 and AAC (.m4a) from AudioMoth, Song Meter and other recorders; time, place and recorder read
  from the files. Resumes after a crash or a closed lid. Nothing is uploaded.
- **Models.** Perch 2.0 (about 15,000 species: birds, frogs, insects, mammals; downloaded on first use), BirdNET 2.4,
  BatDetect2 for UK bats (you make its files from the official package) and SpeciesNet with MegaDetector for camera
  traps. Perch is the default in Africa and South Asia, where BirdNET knows fewer species.
- **Review fast.** Clips from every confidence level per species, spectrogram and audio, keyboard shortcuts. Each answer
  refits that species' threshold so what you keep is right at least 90% of the time.
- **Wildlife Network Classifier.** Learns your local species from your review answers and from clips you name, including
  species no model knows. Find more like a clip, train, and share the classifier with others.
- **Export.** Darwin Core Archive for GBIF, WDX, Raven selection tables (one per site), Audacity labels, occupancy
  tables, CSV, or publish to a Wildlife Network
  dataset with credit to its authors.

## See it work

**1. Add a folder of recordings, then name each recorder and say where it was.**

<img src="docs/media/studio-add-recordings.gif" width="720" alt="Adding a folder of recordings and entering the recorder's name and place" />

**2. Find species. The models run on your own computer.**

<img src="docs/media/studio-find-species.gif" width="720" alt="Finding species: progress shows recordings done, minutes of audio and detections" />

**3. Check the results. Play clips and answer yes, no or not sure.**

<img src="docs/media/studio-review.gif" width="720" alt="Reviewing Eurasian Blackbird clips on the spectrogram" />

**4. Export for GBIF, as CSV or Raven tables, or publish to Wildlife Network.**

<img src="docs/media/studio-export.gif" width="720" alt="The export screen with dataset details and export formats" />

The recordings in these clips are CC0 bird recordings shared by iNaturalist users.

## Live stations

Researchers can check a running station's detections without copying its SD card. On the Recordings screen, **Add a
live station** takes the address of a [Wildlife Network Base](https://wlnw.org/contribute) or a
[BirdNET-Go](https://github.com/tphakala/birdnet-go) station on the same network (for example `192.168.1.20` or
`wnbase.local`) and a range of days. Studio reads the detections from BirdNET-Go's API (`/api/v2/detections`; a Base is
recognised by its `/api/info` and runs BirdNET-Go on port 8080) and adds each one as a short recording with the station's
species, confidence, time and place. Review fetches each clip (`/api/v2/audio/<id>`) the first time it is played and keeps
it in a `<project> clips` folder next to the project. Answers, thresholds, exports and publishing work as for other
imported results; Studio's own models do not run on these clips. **Refresh** adds the detections made since the last
import, and a detection is never added twice. Studio only reads (no login, nothing sent to the station), so BirdNET-Go's
private mode must be off. BirdNET-Pi has no stable read API and is not supported live: copy its files and use **Import
results**.

## Download

Installers for macOS (Apple Silicon and Intel), Windows and Linux (x64 AppImage and deb):
[latest release](https://github.com/wlnw-org/wlnw-studio/releases/latest). Early test releases. macOS builds are signed
with an Apple Developer ID and notarized by Apple. Studio checks for a newer version when it starts and offers to install
it; every update is verified against the project's signing key before it is installed.

- [macOS, Apple Silicon](https://github.com/wlnw-org/wlnw-studio/releases/latest/download/Wildlife-Network-Studio-mac-arm64.dmg)
- [macOS, Intel](https://github.com/wlnw-org/wlnw-studio/releases/latest/download/Wildlife-Network-Studio-mac-intel.dmg)
- [Windows installer](https://github.com/wlnw-org/wlnw-studio/releases/latest/download/Wildlife-Network-Studio-windows-x64-setup.exe)
- [Linux AppImage](https://github.com/wlnw-org/wlnw-studio/releases/latest/download/Wildlife-Network-Studio-linux-x64.AppImage)
  (`chmod +x` it, then run it) or [deb](https://github.com/wlnw-org/wlnw-studio/releases/latest/download/Wildlife-Network-Studio-linux-x64.deb)
  for Debian and Ubuntu

Windows builds: free code signing provided by SignPath.io, certificate by SignPath Foundation (application in progress:
until it is approved, Windows installers are unsigned and Windows shows a SmartScreen warning). See the
[code signing policy](#code-signing-policy).

## Build

Rust (stable), Node 22 and pnpm 10.

```bash
cargo test --release -p wlnw-engine
```
```bash
cd app && pnpm install && pnpm tauri dev
```

The engine also works from the command line: `cargo run --release -p wlnw-engine --bin wlnw` lists its commands.
Model conversion and accuracy checks: [docs/SPIKE.md](docs/SPIKE.md).

## Code signing policy

Windows releases are to be signed by SignPath Foundation (free code signing provided by SignPath.io, certificate by
SignPath Foundation); macOS releases are signed with the maintainer's Apple Developer ID.

- Only files built by this repository's GitHub Actions workflow ([.github/workflows/build.yml](.github/workflows/build.yml))
  from the tagged source are signed. Nothing built elsewhere is signed.
- Every release is approved by hand before signing.
- Roles:
  - Committers and reviewers: [members of the wlnw-org organisation](https://github.com/orgs/wlnw-org/people)
  - Approvers: [owners of the wlnw-org organisation](https://github.com/orgs/wlnw-org/people?query=role%3Aowner)
- All team members use multi-factor authentication for GitHub and SignPath.

## Privacy

Your recordings and photos are processed on your own computer and are never uploaded. Studio contacts other systems in
these cases only:
- the update check: when it starts, the app asks wlnw.org (and GitHub as a fallback) whether a newer version exists. The
  request carries the app version, operating system and processor type, which wlnw.org counts to know which builds are in
  use, and nothing about you or your recordings. Nothing is downloaded unless you click Install;
- "Use Wildlife Network when online" (on by default, turn it off in Settings): Studio asks wlnw.org which species are
  known near each recorder, usual arrival weeks, protected areas and species photos, sending only the recorder's position
  rounded to about 10 km and species names. Never audio, files or results. Answers are kept in the project for 30 days;
- "Share my checked answers" (off unless you turn it on in Settings): for each answer you checked, Studio sends the
  species, yes or no, the clip's Perch 2.0 embedding (numbers, not audio and not reversible to audio), the place rounded to
  1 degree and the year and week, to help train open regional classifiers. A random key kept on your computer lets you
  delete everything shared;
- downloading a model (Perch 2.0 from Hugging Face), when you click Download;
- downloading FFmpeg (from ffmpeg.martin-riedl.de on macOS and Linux, GitHub or gyan.dev on Windows), only when you
  ask for video clips and it is not installed yet;
- map tiles (OpenFreeMap) when you open the place picker;
- a station on your own network (Wildlife Network Base or BirdNET-Go), when you add a live station or refresh it or play
  its clips; Studio only reads from it;
- Wildlife Network (wlnw.org), when you publish a dataset with its upload key; then the detections you chose to
  publish are sent ([wlnw.org privacy policy](https://wlnw.org/privacy)).

Studio has no analytics, no crash reporting and no accounts.

Full policy, your rights and how to complain: [PRIVACY.md](PRIVACY.md).

## Contributing and support

- [How to contribute](https://github.com/wlnw-org/.github/blob/main/CONTRIBUTING.md), [Code of Conduct](https://github.com/wlnw-org/.github/blob/main/CODE_OF_CONDUCT.md) and [governance](https://github.com/wlnw-org/.github/blob/main/GOVERNANCE.md)
- [Getting help](https://github.com/wlnw-org/.github/blob/main/SUPPORT.md) and [reporting a security problem](https://github.com/wlnw-org/.github/blob/main/SECURITY.md)
- [MAINTAINERS.md](MAINTAINERS.md), [CHANGELOG.md](CHANGELOG.md), [ROADMAP.md](ROADMAP.md) and [how releases are made](RELEASING.md)

**How to cite.** Use [CITATION.cff](CITATION.cff) (GitHub's "Cite this repository" button) for Studio, and cite each model you used: the references are in [NOTICE](NOTICE), the app's Credits window and every export.

**Support the project.** Sponsor it on [Open Collective](https://opencollective.com/wildlife-network), where every expense is public, or through [GitHub Sponsors](https://github.com/sponsors/arunrajiah).

## Licence

Studio's code is Apache-2.0 ([LICENSE](LICENSE)), with one exception.

| Part | Licence |
|---|---|
| Studio's code (everything outside `crates/batdetect2`) | Apache-2.0 |
| `crates/batdetect2`, Studio's translation of BatDetect2's processing | CC BY-NC 4.0, non-commercial use only ([its LICENSE](crates/batdetect2/LICENSE), [NOTICE](crates/batdetect2/NOTICE)) |
| Perch 2.0 model | Apache-2.0 |
| BirdNET 2.4 model, by the BirdNET team (K. Lisa Yang Center for Conservation Bioacoustics, Cornell Lab of Ornithology, and Chemnitz University of Technology) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), non-commercial use only |
| BatDetect2 UK model | CC BY-NC 4.0, non-commercial use only. Not hosted by Wildlife Network |
| SpeciesNet model | Apache-2.0 |
| MegaDetector v6 MIT | MIT code, CC BY 4.0 weights |

The BatDetect2 part keeps BatDetect2's licence at the request of its authors, because it is a direct translation of
their code. The installers include it, so the bat feature of Studio is for non-commercial use only. [NOTICE](NOTICE),
the app's Credits and licences window and every export say who made each model and how to cite it. Permissions from
model authors are recorded in [docs/PERMISSIONS.md](docs/PERMISSIONS.md).
