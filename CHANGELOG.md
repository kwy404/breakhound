# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-04

### Added

- `--zones` rejects a name that is not an IANA time zone, with a "did you mean" hint (`America/New_Yrok` suggests `America/New_York`). The API (`hunt`) throws the same error.
- The website is available in Portuguese, Spanish and Japanese, with `hreflang` links and a sitemap entry for every language. The READMEs are also in all four languages, under `i18n/`.

### Changed

- edgegoat 1.1, so the hunt uses its newer edge case pools.
- The documentation site is redrawn as a courtroom sketch pad: hand drawn illustrations, a working light and dark theme, custom controls, a reading progress bar on guides and a new social image. It is built with Monsoon 0.2.1, Voodoo.js 1.1.1 and glyphfox 1.4.0 icons.
- CI uses `actions/checkout@v7` and `actions/setup-node@v7`, and the GitHub Actions guide shows the same versions.

### Fixed

- `--only` with a pattern that matches no exported function reported a clean run on zero functions. It now stops with an error that lists the exported names and suggests the closest one.
- `--timeout 0`, `--max-calls 0` and fractional values such as `--max-calls 2.5` were accepted and gave confusing runs. `--seed` now takes a whole number of 0 or more, and `--max-calls` and `--timeout` a whole number of 1 or more.

## [1.1.0] - 2026-10-17

### Added

- `--baseline <file>` compares the run with an earlier JSON report and lists new and fixed findings. `--baseline last` uses the previous run saved in `.breakhound/report.json`. With `--fail-on`, only new findings fail the run, so a CI job can gate on regressions between two versions.
- `compareReports` and `formatComparison` in the API.
- `breakhound` with no target hunts the package in the current folder when it has a `package.json`.
- Unknown options, rule ids and severities get a "did you mean" hint.

### Changed

- The documentation site is rebuilt as a terminal and detective case files, with Voodoo.js 1.0.0. The home page opens with a paste and see demo that compares two versions of a function in the browser, and the recorded run and CLI help show `--baseline`.
- Seasonal themes on the site for special dates, with Sniff in costume.
- The site keeps four guides with plain titles, and links to retired guides point to the home page.
- Shorter READMEs and package keywords. "More from kwy404" lists the newest projects.

## [1.0.0] - 2026-10-13

### Changed

- First stable release. The public API is now covered by semantic versioning: breaking changes only in a new major version.

## [0.1.1] - 2026-10-12

### Fixed

- Republish so the npm package page shows the README.

## [0.1.0] - 2026-10-12

### Added

- CLI: `breakhound <package or path>` analyzes an npm package or a local folder.
- TypeScript signature extraction to discover the exported functions and their parameter types.
- Edge case inputs generated from edgegoat for each parameter type.
- Isolated child process runner with per call timeouts, so a hanging or crashing library cannot take down the analysis.
- Oracles:
  - lone surrogate output
  - time zone dependent output
  - unexpected crash
  - NaN leak
  - roundtrip
  - idempotence
  - negative zero sign
  - nondeterminism
- Terminal and JSON output.
- `--fail-on` option to make breakhound exit with a non zero code in CI.

[Unreleased]: https://github.com/kwy404/breakhound/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/kwy404/breakhound/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/kwy404/breakhound/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/kwy404/breakhound/compare/v0.1.1...v1.0.0
[0.1.1]: https://github.com/kwy404/breakhound/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/kwy404/breakhound/releases/tag/v0.1.0
