# Privacy Policy for Learning Copilot

**Effective Date:** August 9, 2026

## 1. Introduction

High-Prio ("we", "our", or "us") provides the **Learning Copilot** browser extension. This Privacy Policy explains how our extension collects, uses, and discloses information, and what choices you have with respect to the information.

## 2. Data We Handle

Learning Copilot does not operate a developer server and does not collect analytics or browsing history. To provide its user-facing explanation feature, the extension handles:

* **Selected website content**: the exact text you select on a webpage.
* **Configuration data**: your chosen provider, model settings, system prompt, and custom personas.
* **Authentication data**: the API key you enter for a cloud AI provider.
* **AI responses**: the explanation returned by your selected provider.

## 3. How It Works

* **Local Storage**: Configuration data and API keys are stored in `chrome.storage.local` on your device. They are not synced to a Learning Copilot server.
* **Website Content**: The declared content script detects the exact text you select so it can display the extension UI. It does not read or retain the page URL, page title, surrounding page text, browsing history, form data, cookies, or page storage.
* **AI Processing**: Only after you click "Explain" does the extension send the selected text and configured prompt instructions directly to the provider you chose: Google Gemini, OpenAI, Anthropic, or an LLM endpoint running on `localhost` or `127.0.0.1`. A cloud provider receives its API key for authentication. We do not receive the request or response.
* **Credential Testing**: When you click "Test Key," the extension sends the entered API key and selected model identifier directly to the chosen cloud provider to verify access. It does not include website content or prompt text in that test. For a local model, "Test Connection" makes a minimal one-token request to the configured loopback endpoint.
* **Security**: Cloud-provider requests use HTTPS. Local endpoints may use HTTP because communication remains on the same device. The extension does not load or execute remotely hosted code.

## 4. Permissions

* **storage**: Used to save your preferences and API keys locally.
* **Website access (`<all_urls>` content-script matches)**: Used to detect a selection and display the explanation UI on the webpage where you are reading.
* **Host permissions**: Limited to the Google Gemini, OpenAI, and Anthropic APIs plus `localhost` and `127.0.0.1`, so the background service worker can contact only a supported provider selected by the user.

The extension does not request the `scripting` or `activeTab` permissions. Its content script is declared statically in the extension manifest rather than injected programmatically.

## 5. Third-Party Services

The extension shares selected text, prompt instructions, and the required API credential only with the provider you explicitly configure and use. The provider processes and retains data under its own terms and privacy policy:

* [Google Gemini Privacy Policy](https://policies.google.com/privacy)
* [OpenAI Privacy Policy](https://openai.com/privacy)
* [Anthropic Privacy Policy](https://www.anthropic.com/privacy)

No data is sold, used for advertising or creditworthiness, or made available for human review by us.

## 6. Retention and User Control

Learning Copilot does not retain provider requests or responses after the UI is closed. Configuration and credentials remain in local extension storage until you clear the fields and save, clear the extension's site data, or uninstall the extension.

## 7. Chrome Web Store Limited Use

Learning Copilot's use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including the Limited Use requirements. Data is used and transferred only as necessary to provide the extension's single purpose: explaining text that the user explicitly selects.

## 8. Contact

If you have questions about this policy, use the support URL listed on Learning Copilot's Chrome Web Store page.

---

# Datenschutzerklärung für Learning Copilot

**Stand:** 09.08.2026

## 1. Einleitung

High-Prio ("wir", "uns") stellt die Browser-Erweiterung **Learning Copilot** zur Verfügung. Diese Datenschutzerklärung erläutert, wie unsere Erweiterung Informationen sammelt, verwendet und weitergibt.

## 2. Verarbeitete Daten

Learning Copilot betreibt keinen Entwicklerserver und erfasst weder Nutzungsanalysen noch den Browserverlauf. Für die nutzerseitig ausgelöste Erklärungsfunktion verarbeitet die Erweiterung:

* **Ausgewählte Webseiteninhalte**: ausschließlich den Text, den Sie auf einer Webseite markieren.
* **Konfigurationsdaten**: den gewählten Anbieter, Modelleinstellungen, System-Prompt und benutzerdefinierte Personas.
* **Authentifizierungsdaten**: den von Ihnen eingegebenen API-Schlüssel eines Cloud-KI-Anbieters.
* **KI-Antworten**: die vom gewählten Anbieter zurückgegebene Erklärung.

## 3. Funktionsweise

* **Lokale Speicherung**: Konfigurationsdaten und API-Schlüssel werden über `chrome.storage.local` auf Ihrem Gerät gespeichert. Sie werden nicht mit einem Learning-Copilot-Server synchronisiert.
* **Webseiteninhalte**: Das deklarierte Content-Skript erkennt ausschließlich den markierten Text, um die Erweiterungsoberfläche anzuzeigen. Es liest oder speichert weder Seiten-URL, Seitentitel, umgebenden Seitentext, Browserverlauf, Formulardaten, Cookies noch Seitenspeicher.
* **KI-Verarbeitung**: Erst nach einem Klick auf "Explain" sendet die Erweiterung den markierten Text und die konfigurierten Prompt-Anweisungen direkt an den gewählten Anbieter: Google Gemini, OpenAI, Anthropic oder einen LLM-Endpunkt auf `localhost` beziehungsweise `127.0.0.1`. Ein Cloud-Anbieter erhält den API-Schlüssel zur Authentifizierung. Wir erhalten weder Anfrage noch Antwort.
* **Test der Zugangsdaten**: Wenn Sie auf "Test Key" klicken, sendet die Erweiterung den eingegebenen API-Schlüssel und die Kennung des ausgewählten Modells direkt an den gewählten Cloud-Anbieter, um den Zugriff zu prüfen. Dieser Test enthält keine Webseiteninhalte oder Prompt-Texte. Bei einem lokalen Modell führt "Test Connection" eine minimale Anfrage mit einem Token an den konfigurierten Loopback-Endpunkt aus.
* **Sicherheit**: Anfragen an Cloud-Anbieter verwenden HTTPS. Lokale Endpunkte dürfen HTTP verwenden, da die Kommunikation auf demselben Gerät bleibt. Die Erweiterung lädt oder führt keinen extern gehosteten Code aus.

## 4. Berechtigungen

* **storage**: Wird verwendet, um Ihre Einstellungen und API-Schlüssel lokal zu speichern.
* **Webseitenzugriff (`<all_urls>`-Übereinstimmung des Content-Skripts)**: Wird verwendet, um eine Markierung zu erkennen und die Erklärungsoberfläche auf der aktuell gelesenen Webseite anzuzeigen.
* **Host-Berechtigungen**: Sind auf die APIs von Google Gemini, OpenAI und Anthropic sowie `localhost` und `127.0.0.1` begrenzt, damit der Hintergrund-Service-Worker nur den vom Nutzer gewählten unterstützten Anbieter kontaktieren kann.

Die Erweiterung fordert weder die Berechtigung `scripting` noch `activeTab` an. Das Content-Skript ist statisch im Erweiterungsmanifest deklariert und wird nicht programmgesteuert injiziert.

## 5. Dienste von Drittanbietern

Die Erweiterung teilt markierten Text, Prompt-Anweisungen und die erforderlichen API-Zugangsdaten ausschließlich mit dem Anbieter, den Sie ausdrücklich konfigurieren und verwenden. Der Anbieter verarbeitet und speichert Daten nach seinen eigenen Bedingungen und Datenschutzrichtlinien:

* [Google Gemini Datenschutzerklärung](https://policies.google.com/privacy)
* [OpenAI Datenschutzerklärung](https://openai.com/privacy)
* [Anthropic Datenschutzerklärung](https://www.anthropic.com/privacy)

Wir verkaufen keine Daten, nutzen sie nicht für Werbung oder Bonitätsprüfungen und ermöglichen keine menschliche Einsichtnahme durch uns.

## 6. Speicherdauer und Kontrolle

Learning Copilot speichert Anbieteranfragen oder -antworten nach dem Schließen der Oberfläche nicht dauerhaft. Konfiguration und Zugangsdaten verbleiben im lokalen Erweiterungsspeicher, bis Sie die Felder leeren und speichern, die Erweiterungsdaten löschen oder die Erweiterung deinstallieren.

## 7. Eingeschränkte Nutzung im Chrome Web Store

Die Nutzung von über Chrome-APIs erhaltenen Informationen durch Learning Copilot entspricht der Chrome Web Store User Data Policy einschließlich der Limited-Use-Anforderungen. Daten werden ausschließlich so verwendet und übertragen, wie es für den einzigen Zweck der Erweiterung erforderlich ist: die Erklärung von Text, den der Nutzer ausdrücklich markiert hat.

## 8. Kontakt

Bei Fragen zu dieser Richtlinie verwenden Sie bitte die auf der Chrome-Web-Store-Seite von Learning Copilot angegebene Support-URL.
