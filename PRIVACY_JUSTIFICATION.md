# Chrome Web Store - Privacy & Permissions Justification

Use the following text when filling out the "Privacy" tab in the Chrome Web Store Developer Dashboard.

## Single Purpose Description
**Learning Copilot** is a productivity tool designed to help users understand complex text on any webpage. Its single purpose is to provide instant, simplified explanations of user-selected text using AI models.

## Permission Justifications

### 1. `storage`
**Justification:**
"This permission is used to locally save the user's configuration preferences, such as their chosen AI provider (Gemini, OpenAI, Claude, or Local), their API keys, and their custom 'Persona' settings. All data is stored locally on the user's device via the Chrome Storage API and is never synced to external servers by us."

### 2. Website Access (`<all_urls>` content-script matches)
**Justification:**
"The extension's single purpose is to explain text selected on the webpage where the user is reading. A statically declared content script must run on arbitrary webpages to detect the exact selection and display the explanation UI. It does not read the page URL, title, surrounding content, cookies, form data, or browsing history. No page data is sent until the user clicks Explain, and then only the selected text is sent to the configured provider."

### 3. Provider Host Permissions
**Justification:**
"The background service worker sends user-triggered explanation and credential/model-test requests directly to the provider the user configured. A cloud test sends only the entered API key and selected model identifier; it does not include website content or prompts. Host access is limited to the supported Google Gemini, OpenAI, and Anthropic API origins and to localhost/127.0.0.1 for an on-device LLM. No arbitrary remote endpoint is permitted."

## Permissions Deliberately Not Requested

- **`scripting`:** Not required. The UI is loaded through a statically declared content script; the extension does not use `chrome.scripting` or `browser.scripting`.
- **`activeTab`:** Not required. The extension does not use temporary tab access or programmatic injection after an action, command, context-menu click, or omnibox gesture.

## Remote Code

**Does your extension utilize remote code?**
**No.**

**Explanation (if asked):**
"All necessary logic, UI components, and libraries (React, Tailwind, etc.) are bundled directly within the extension package. The extension does not load or execute any external scripts, modules, or code from remote servers. It only makes API calls to the user-configured LLM providers (Google, OpenAI, Anthropic) to process text."

## Data Use Disclosures

Disclose at least the following in the Developer Dashboard and keep the selections consistent with the published privacy policy:

- **Website content:** The exact text selected by the user is processed locally and sent to the configured AI provider only after the user clicks Explain.
- **Authentication information:** Provider API keys are entered by the user, stored in `chrome.storage.local`, and sent only to the selected provider for authentication.
- **Credential testing:** When the user explicitly clicks Test Key, the extension sends the entered key and selected model identifier directly to that provider to verify model access. It sends no website content or prompt as part of a cloud key test.
- **User-provided configuration:** Custom prompts and personas are stored locally and included in provider requests when selected. If the dashboard offers a corresponding user-generated-content category, disclose it.

The extension does not collect analytics, browsing history, page URLs, advertising data, location, financial information, health information, or personal communications as separate data categories.

## Limited Use Certification

Certify all applicable Limited Use statements. The public privacy policy contains the required affirmative Limited Use disclosure.
