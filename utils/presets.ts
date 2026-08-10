export interface Preset {
    id: string;
    name: string;
    prompt: string;
}

export const PRESETS: Preset[] = [
    {
        id: 'simple',
        name: 'Simple',
        prompt: 'Explain this text in simple, clear language. Focus on the core meaning.'
    },
    {
        id: 'kid',
        name: 'Like a 5yo',
        prompt: 'Explain this as if I am a 5-year-old child. Use simple analogies and very basic words.'
    },
    {
        id: 'fun',
        name: 'Fun & Sarcastic',
        prompt: 'Explain this in a fun, slightly sarcastic and witty tone. Make it entertaining but accurate.'
    },
    {
        id: 'academic',
        name: 'Academic',
        prompt: 'Explain this in a formal, academic tone. Focus on definitions and nuance.'
    }
];

export const getPresetPrompt = (id: string): string | undefined => {
    return PRESETS.find(p => p.id === id)?.prompt;
};
