import type { LLMProvider } from './storage';

export type CloudProvider = Exclude<LLMProvider, 'local'>;

export const DEFAULT_CLOUD_MODELS = {
    gemini: 'gemini-3.5-flash-lite',
    openai: 'gpt-5.6-luna',
    anthropic: 'claude-haiku-4-5',
} as const satisfies Record<CloudProvider, string>;

export const getCloudModel = (provider: CloudProvider, customModelName: string): string =>
    customModelName.trim() || DEFAULT_CLOUD_MODELS[provider];
