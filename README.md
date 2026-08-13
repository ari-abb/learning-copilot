<div align="center">
  <img src="assets/copilot.png" alt="Learning Copilot logo" width="112" height="112">

  <h1>Learning Copilot</h1>

  <p><strong>Turn difficult passages into clear explanations—right where you are reading.</strong></p>

  <p>
    <a href="https://github.com/ari-abb/learning-copilot/actions/workflows/ci.yml"><img src="https://github.com/ari-abb/learning-copilot/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
    <img src="https://img.shields.io/badge/version-0.8.2_dev-8b5cf6" alt="Version 0.8.2 development">
    <img src="https://img.shields.io/badge/status-beta-f59e0b" alt="Status: beta">
    <img src="https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Manifest V3">
  </p>

  <p>
    <a href="#quick-start">Quick start</a> ·
    <a href="#features">Features</a> ·
    <a href="#screenshots">Screenshots</a> ·
    <a href="#documentation">Documentation</a> ·
    <a href="PRIVACY_POLICY.md">Privacy</a> ·
    <a href="CONTRIBUTING.md">Contributing</a>
  </p>
</div>

<p align="center">
  <a href="assets/screenshots/settings-guide.jpg">
    <img src="assets/screenshots/settings-guide.jpg" alt="Learning Copilot onboarding screen showing the Select, Explain, Understand workflow" width="900">
  </a>
</p>

Learning Copilot is a browser extension for students, researchers, and curious readers. Select a passage on almost any webpage, choose how you want it explained, and stream the answer into a movable panel without breaking your reading flow.

> [!IMPORTANT]
> Version 0.8.1 is the accepted Chrome Web Store baseline; this repository currently tracks version 0.8.2 development. You need your own cloud-provider API key or a local model. AI output can be wrong, so verify important explanations against a reliable source.

## Features

| | Capability | What it gives you |
| --- | --- | --- |
| ✨ | **One-click explanations** | Select text, pick a style, and explain it without opening another tab. |
| ⚡ | **Streaming answers** | Read the response as it arrives; stop an active request whenever you need to. |
| 🧠 | **Multiple AI providers** | Use Gemini, OpenAI, Claude, or a loopback Ollama/LM Studio-compatible endpoint. |
| 🎭 | **Explanation styles** | Start with Simple, Like a 5yo, Fun & Sarcastic, or Academic—or write reusable custom personas. |
| 🪟 | **Adaptive in-page workspace** | Resize down to a 220 px panel; text shrinks with the width, while Compact, Balanced, and Large preferences preserve user choice. |
| 🔌 | **Connection checks** | Test the current key and model, or a local endpoint, before saving the configuration. |
| 🛡️ | **Direct data path** | Settings stay in local extension storage; requests go directly to the provider you configure. |

The extension reads the text you explicitly select. It sends that text and the active prompt instructions only after you choose **Explain**. Learning Copilot has no analytics and no developer-operated backend.

## How it works

```text
Select a passage  →  Choose a style  →  Explain  →  Read, move, resize, or stop
```

Cloud mode sends the request directly to Gemini, OpenAI, or Anthropic. Local mode accepts only HTTP(S) endpoints on `localhost` or `127.0.0.1`; the extension does not bundle or start a model server.

## Screenshots

### See it in action

<p align="center">
  <a href="assets/screenshots/select_text.png">
    <img src="assets/screenshots/select_text.png" alt="Text selected on an arXiv page with the Learning Copilot explanation action and style picker visible" width="900">
  </a>
  <br><strong>Select a difficult passage without leaving the page</strong><br>
  <sub>Choose an explanation style and start from the text you are already reading.</sub>
</p>

<p align="center">
  <a href="assets/screenshots/custom_explanation_personas.jpeg">
    <img src="assets/screenshots/custom_explanation_personas.jpeg" alt="Learning Copilot explaining scientific text with a custom Angry dad persona" width="900">
  </a>
  <br><strong>Explain it in your own style</strong><br>
  <sub>Use a custom persona to change the tone, depth, and structure.</sub>
</p>

<p align="center">
  <a href="assets/screenshots/drag_resize.jpeg">
    <img src="assets/screenshots/drag_resize.jpeg" alt="Learning Copilot explanation panel enlarged over an arXiv page to demonstrate dragging and resizing" width="900">
  </a>
  <br><strong>Make room when you need it</strong><br>
  <sub>Drag the explanation panel anywhere and resize it for longer answers.</sub>
</p>

### Configure it your way

<table>
  <tr>
    <td width="50%" align="center">
      <a href="assets/screenshots/provider-settings.jpg">
        <img src="assets/screenshots/provider-settings.jpg" alt="Learning Copilot provider configuration screen" width="100%">
      </a>
      <br><strong>Bring your preferred provider</strong><br>
      <sub>Configure and test a cloud key or local model endpoint.</sub>
    </td>
    <td width="50%" align="center">
      <a href="assets/screenshots/personas.jpg">
        <img src="assets/screenshots/personas.jpg" alt="Learning Copilot custom explanation personas screen" width="100%">
      </a>
      <br><strong>Make explanations sound right for you</strong><br>
      <sub>Create reusable instructions for tone, depth, and structure.</sub>
    </td>
  </tr>
</table>

## Quick start

### Requirements

- Node.js 24+
- npm
- Chrome, Edge, Brave, or another Chromium-based browser

### Build and install

```bash
git clone https://github.com/ari-abb/learning-copilot.git
cd learning-copilot
npm ci
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select `.output/chrome-mv3`.

### Get your first explanation

1. Open Learning Copilot from the browser toolbar.
2. Choose Gemini, OpenAI, Claude, or Local and enter the required connection details.
3. Choose a Compact, Balanced, or Large interface, then select **Test Key** or **Test Connection** and **Save Changes**.
4. Open a normal webpage and select up to 20,000 characters.
5. Choose an explanation style and select **Explain**.

Provider-specific setup and troubleshooting live in [Getting Started](docs/GETTING_STARTED.md).

## Privacy and product boundaries

- API keys and settings are stored in `chrome.storage.local`, not an encrypted credential vault. Anyone with access to the browser profile may be able to recover them.
- Cloud requests may be retained, billed, or rate-limited under the selected provider's policies.
- Browser-internal pages, extension stores, and some embedded viewers block content scripts.
- Chrome's built-in PDF viewer does not expose selected PDF text as a normal webpage DOM. On arXiv, use the paper's **HTML** version for the in-page selection workflow.
- Selected webpage text is untrusted input and may contain prompt-injection instructions. Treat generated output as a learning aid, not medical, legal, financial, or security advice.
- Chrome is the reviewed release target. A Firefox build command exists, but this release has not completed a Firefox compatibility pass.

See the [Privacy Policy](PRIVACY_POLICY.md) for the full data flow and [Security Policy](SECURITY.md) for the trust model and reporting path.

## Documentation

| Guide | Use it for |
| --- | --- |
| [Getting Started](docs/GETTING_STARTED.md) | Installation, provider setup, first use, and troubleshooting |
| [Project Overview](docs/PROJECT_OVERVIEW.md) | Architecture, data flow, permissions, and technical constraints |
| [Privacy Policy](PRIVACY_POLICY.md) | Data handling, third-party providers, retention, and user control |
| [Security Policy](SECURITY.md) | Trust boundaries and private vulnerability reporting |
| [Contributing](CONTRIBUTING.md) | Local development, validation, and pull-request expectations |

## Development

```bash
npm run dev          # Start WXT development mode
npm run check        # Run TypeScript and runtime-boundary tests
npm run verify:store # Check, build, and audit the production package
npm run release:chrome
```

The production-package gate validates the Manifest V3 targets, permissions, provider-host allowlist, icon dimensions, source maps, starter assets, and common remote/evaluated-code patterns.

## Project status and license

Learning Copilot v0.8.1 is the accepted Chrome Web Store baseline. The repository currently tracks v0.8.2 development; a fresh manual Chrome smoke test and live-provider checks remain required before its release.

No open-source license has been declared yet. Until a `LICENSE` file is added, the repository is source-available but does not grant general rights to copy, modify, or redistribute the code.
