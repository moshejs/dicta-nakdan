# Changelog

Notable changes to `dicta-nakdan`. Versions follow [semver](https://semver.org/).

## 1.2.0 — unreleased

### Added
- `morphology` option: returns Dicta's morphological analyses (lemma and morphology code) for every vocalization option, in the new `NakdanWord.analyses` field.
- `keepQamatzQatan` option: marks qamatz qatan with its own code point (U+05C7).
- Long texts are split automatically. Text over `chunkSize` (default 10000) is cut at line breaks, sentence ends or spaces and sent one request at a time. Pass `chunkSize: Infinity` for the old single-request behavior.
- CI on every push and pull request (Node 18, 20, 22), and a weekly live smoke test against Dicta's API.

### Changed
- `timeoutMs` applies to each request, so a text sent in several pieces can take longer than `timeoutMs` in total. Texts under `chunkSize` behave as before.

## 1.1.0 — 2026-10-10

### Changed
- Dicta's `|` prefix markers are stripped from `vocalized`, `options` and `text`.
- The pointed text keeps the input's own spacing and punctuation (geresh, gershayim, curly quotes, no-break spaces, bidi marks), and `word` is the token exactly as it appears in the input.

### Added
- `signal` option to cancel a request.
- Dicta's own error message is included on HTTP failures.
- Unknown genres and bad timeouts are rejected before any network call.

### Fixed
- The timeout covers the response body, not only the headers.

## 1.0.0 — 2026-07-16

- First release: `vocalize()` and `nakdan()` over Dicta's Nakdan API, with typed per-word options and confidence.
