# Releasing

Studio uses [semantic versioning](https://semver.org). While it is 0.x, a minor version (0.2.0) can change how things work, and a patch version (0.1.27) adds fixes and smaller features.

## Steps

1. Set the new version in `Cargo.toml`, `app/package.json`, `app/src-tauri/Cargo.toml` and `app/src-tauri/tauri.conf.json`, and update the version line in the README.
2. Write `docs/releases/vX.Y.Z.md`: plain-language notes for users. They also appear at [wlnw.org/help/whats-new](https://wlnw.org/help/whats-new), so check that the help guides still match.
3. Add the version to [CHANGELOG.md](CHANGELOG.md).
4. Merge to `main`, then tag that commit `vX.Y.Z` and push the tag.
5. The [Build workflow](.github/workflows/build.yml) builds every platform from the tag and creates a **draft** GitHub Release with the installers, the updater signatures (`.sig`) and `latest.json`.
6. Install and check the draft on at least one platform, then publish it. The app's updater only sees a release once it is published.

## Signatures

- Every installer and update file has a `.sig` signature made with the Tauri updater key. The app refuses an update whose signature does not match.
- Code signing for Windows and macOS follows the [code signing policy](README.md#code-signing-policy).
- Only files built by the workflow from a tagged commit are released.
