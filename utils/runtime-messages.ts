import type { AppSettings } from './storage';

export const MAX_SELECTION_LENGTH = 20_000;
export const MAX_STYLE_LENGTH = 200;

const providerNames = ['gemini', 'openai', 'anthropic', 'local'] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

export interface ProviderTestRequest {
    action: 'test-provider';
    settings: AppSettings;
}

export type ProviderTestResponse =
    | { ok: true; model: string }
    | { ok: false; error: string };

export interface ExplainRequest {
    action: 'explain';
    text: string;
    style: string;
}

export interface CancelRequest {
    action: 'cancel';
}

export type ExplanationStreamRequest = ExplainRequest | CancelRequest;

export type ExplanationStreamResponse =
    | { type: 'chunk'; chunk: string }
    | { type: 'done' }
    | { type: 'error'; error: string };

export const isProviderTestRequest = (message: unknown): message is ProviderTestRequest => {
    if (!isRecord(message) || message.action !== 'test-provider' || !isRecord(message.settings)) return false;
    return providerNames.includes(message.settings.provider as typeof providerNames[number]);
};

export const isExplainRequest = (message: unknown): message is ExplainRequest => {
    if (!isRecord(message) || message.action !== 'explain') return false;
    return typeof message.text === 'string' &&
        message.text.trim().length > 0 &&
        message.text.length <= MAX_SELECTION_LENGTH &&
        typeof message.style === 'string' &&
        message.style.length > 0 &&
        message.style.length <= MAX_STYLE_LENGTH;
};

export const isCancelRequest = (message: unknown): message is CancelRequest =>
    isRecord(message) && message.action === 'cancel';
