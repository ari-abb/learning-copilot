// Storage utility
import { storage } from '@wxt-dev/storage';
import { normalizeInterfaceScale, type InterfaceScale } from './ui-sizing';

export type LLMProvider = 'gemini' | 'openai' | 'anthropic' | 'local';

export interface AppSettings {
    provider: LLMProvider;
    geminiApiKey: string;
    openaiApiKey: string;
    anthropicApiKey: string;
    localBaseUrl: string;
    localModel: string;
    customModelName: string; // Override for cloud providers if needed
    promptStyle: string;
    customPrompt: string;
    systemPrompt: string;
    debugMode: boolean;
    interfaceScale: InterfaceScale;
    customPersonas: Array<{ id: string; name: string; prompt: string }>;
}

export const defaultSettings: AppSettings = {
    provider: 'gemini',
    geminiApiKey: '',
    openaiApiKey: '',
    anthropicApiKey: '',
    localBaseUrl: 'http://localhost:11434/api/generate',
    localModel: 'llama3',
    customModelName: '',
    promptStyle: 'simple',
    customPrompt: 'Explain this text clearly and concisely.',
    systemPrompt: "You are a helpful AI assistant explaining complex text. Your goal is to simplify and clarify the selected text based on the user's preferred style.",
    debugMode: false,
    interfaceScale: 'balanced',
    customPersonas: [
        { id: 'dev', name: 'Developer', prompt: 'Explain this concept from a technical software engineering perspective.' },
        { id: 'tldr', name: 'TL;DR', prompt: 'Provide a very concise single-sentence summary.' }
    ]
};

export const withDefaultSettings = (value?: Partial<AppSettings> | null): AppSettings => ({
    ...defaultSettings,
    ...value,
    interfaceScale: normalizeInterfaceScale(value?.interfaceScale),
    customPersonas: value?.customPersonas ?? defaultSettings.customPersonas,
});

export const settings = storage.defineItem<AppSettings>('local:settings', {
    defaultValue: defaultSettings,
});
