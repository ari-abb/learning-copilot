import { getProvider } from '@/utils/llm-providers';
import {
  isCancelRequest,
  isExplainRequest,
  isProviderTestRequest,
  MAX_SELECTION_LENGTH,
  type ExplanationStreamResponse,
  type ProviderTestResponse,
} from '@/utils/runtime-messages';
import { settings } from '@/utils/storage';

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'The provider request failed for an unknown reason.';

export default defineBackground(() => {
  browser.action.onClicked.addListener(() => {
    browser.runtime.openOptionsPage();
  });

  browser.runtime.onMessage.addListener((message: unknown) => {
    if (!isProviderTestRequest(message)) return;

    return (async (): Promise<ProviderTestResponse> => {
      try {
        const result = await getProvider(message.settings.provider).test(message.settings);
        return { ok: true, model: result.model };
      } catch (error) {
        return { ok: false, error: errorMessage(error) };
      }
    })();
  });

  browser.runtime.onConnect.addListener((port) => {
    if (port.name !== 'llm-stream') return;

    let activeController: AbortController | null = null;
    let disconnected = false;
    const post = (message: ExplanationStreamResponse) => {
      if (disconnected) return;
      try {
        port.postMessage(message);
      } catch {
        disconnected = true;
        activeController?.abort();
      }
    };

    port.onDisconnect.addListener(() => {
      disconnected = true;
      activeController?.abort();
      activeController = null;
    });

    port.onMessage.addListener(async (message: unknown) => {
      if (isCancelRequest(message)) {
        activeController?.abort();
        activeController = null;
        return;
      }

      if (!isExplainRequest(message)) {
        post({ type: 'error', error: `Select between 1 and ${MAX_SELECTION_LENGTH.toLocaleString()} characters to explain.` });
        return;
      }

      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      let debugMode = false;

      try {
        const userSettings = await settings.getValue();
        debugMode = userSettings.debugMode;

        if (debugMode) {
          console.log('Learning Copilot: explanation requested', {
            provider: userSettings.provider,
            style: message.style,
            textLength: message.text.length,
          });
        }

        await getProvider(userSettings.provider).generate({
          text: message.text,
          style: message.style,
          settings: userSettings,
          signal: controller.signal,
          onUpdate: (chunk) => post({ type: 'chunk', chunk }),
        });

        if (!controller.signal.aborted) post({ type: 'done' });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (debugMode) console.error('Learning Copilot: explanation request failed', error);
        post({ type: 'error', error: errorMessage(error) });
      } finally {
        if (activeController === controller) activeController = null;
      }
    });
  });
});
