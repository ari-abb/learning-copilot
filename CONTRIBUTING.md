# Contributing

Thanks for helping make Learning Copilot clearer, safer, and easier to use.

## Development setup

Requirements: Node.js 24+, npm, and a Chromium-based browser.

Use `dev` as the integration branch for the next release. The `main` branch is the accepted Chrome Web Store baseline and should change only for release promotion or accurate stable-release documentation.

```bash
git switch dev
npm ci
npm run dev
```

WXT prints the development-build location. Load that unpacked directory from the browser's extensions page, then reload both the extension and the test page when changing background or content-script behavior.

## Before opening a pull request

```bash
npm run check
npm run verify:store
```

Also manually exercise the behavior you changed. UI work should be checked at desktop and narrow widths; provider work should cover success, provider rejection, cancellation, and a second request replacing the first.

## Pull-request expectations

- Keep permissions and host access at the minimum needed for the shipped behavior.
- Never commit API keys, provider responses, selected private text, `.output`, `.wxt`, or local debug logs.
- Add or update tests for runtime-message validation and other deterministic logic.
- Update user-facing documentation when behavior, data handling, permissions, defaults, or limitations change.
- Keep README screenshots synchronized with the built interface; capture real product states without keys, private text, or invented capabilities.
- Do not add a compatibility, privacy, performance, or security claim without evidence from the code and verification output.
- Keep generated artifacts out of commits unless a maintainer explicitly requests a release artifact.

The project does not yet declare an open-source license. Discuss substantial contributions with the maintainer before investing significant work.

## Architecture and release process

Read [Project Overview](docs/PROJECT_OVERVIEW.md) before changing trust boundaries or provider integrations. Chrome Web Store release builds must also pass `npm run verify:store`. Promote `dev` to `main` only after the release version, automated checks, manual Chrome smoke test, live-provider checks, Store disclosures, and upload artifact have been reviewed together.

Security vulnerabilities should not be filed as public issues. Follow [SECURITY.md](SECURITY.md) instead.
