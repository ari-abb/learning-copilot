# Getting Started

This guide takes a source checkout to the first successful explanation. Version 0.8.1 is the accepted Chrome Web Store baseline; the repository currently tracks the next development version.

## 1. Build and load the extension

Install Node.js 24 or newer and npm, then run:

```bash
git clone https://github.com/ari-abb/learning-copilot.git
cd learning-copilot
npm ci
npm run build
```

In Chrome, Edge, or Brave:

1. Open the browser's extensions page, such as `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the generated `.output/chrome-mv3` directory.
5. Pin Learning Copilot if you want quick access to Settings.

After each new production build, reload the unpacked extension from the extensions page.

## 2. Connect a provider

Open Learning Copilot from the toolbar and select **Settings**.

### Cloud provider

Choose Gemini, OpenAI, or Claude and paste a key issued by that provider. Learning Copilot stores the key in local extension storage. **Test Key** sends the credential and active model identifier directly to the provider; it does not send selected website text or prompt instructions during the test.

- [Google AI Studio keys](https://aistudio.google.com/app/apikey)
- [OpenAI API keys](https://platform.openai.com/api-keys)
- [Claude Platform API keys](https://platform.claude.com/settings/keys)

The Settings page provides these same official key-management links directly beneath each cloud-provider key field. This is deliberate onboarding support for users who have not created an API key before; provider accounts, billing, and API access remain separate from Learning Copilot.

Provider pricing, retention, quotas, and geographic availability are controlled by the provider and can change independently of this project.

### Local provider

Choose **Local**, enter the model-server endpoint and model name, then select **Test Connection**. The endpoint must use HTTP or HTTPS on `localhost` or `127.0.0.1`; remote hosts and URLs containing embedded credentials are rejected.

Examples:

```text
http://localhost:11434/api/generate
http://localhost:1234/v1/chat/completions
```

The extension does not install, start, or configure Ollama, LM Studio, or a model for you.

### Interface size

Choose **Compact**, **Balanced**, or **Large** before saving. This sets the preferred size of the selection pill, result panel, and explanation text. The result text also scales down automatically as you narrow the panel, which can be resized to 220 pixels wide.

## 3. Explain a selection

1. Open a normal webpage. Browser-internal pages and extension stores block content scripts.
2. Select up to 20,000 characters.
3. Choose an explanation style from the action bar.
4. Select **Explain**.
5. Move or resize the result panel as needed. Use **Stop generating** or press Escape to stop and close the interface.

Selecting new text while the result panel is open keeps the panel in place and prepares it for the new selection. Choose **Explain selection** to submit the new text.

## Troubleshooting

### The selection action does not appear

- Confirm the extension is enabled and reload the webpage after installing or updating it.
- Try a normal HTTPS webpage. Chrome blocks content scripts on `chrome://` pages, the Chrome Web Store, and some embedded document viewers.
- Chrome's built-in PDF viewer renders a protected browser surface rather than a normal webpage DOM, so Learning Copilot cannot observe PDF text selections there. For arXiv papers, choose the **HTML** version; downloading or opening the same paper in Chrome's PDF viewer does not change this limitation.
- Check that the selection contains visible text.

### A key test fails

- Confirm the key belongs to the selected provider.
- Clear the custom model field to use the project default, or enter a model your account can access.
- Read the provider message shown below the Test button; the settings form tests unsaved values.

### A local connection fails

- Start the model server before testing.
- Confirm the model name exists and the endpoint matches its API shape.
- Use `localhost` or `127.0.0.1`, not a LAN address or remote hostname.
- If the local server is HTTP, keep it on the same device and do not expose it to untrusted networks.

### Output looks unsafe or incorrect

Selected webpage content can contain misleading claims or prompt-injection instructions. Stop the request, choose a more constrained persona, and verify important facts with a reliable source. Do not treat model output as medical, legal, financial, or security advice.
