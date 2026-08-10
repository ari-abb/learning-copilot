import type { AppSettings, LLMProvider } from './storage';
import { getCloudModel } from './models';

export interface LLMRequest {
    text: string;
    style: string;
    settings: AppSettings;
    signal: AbortSignal;
    onUpdate: (chunk: string) => void;
}

export interface LLMProviderInterface {
    generate(request: LLMRequest): Promise<void>;
    test(settings: AppSettings): Promise<ProviderTestResult>;
}

export interface ProviderTestResult {
    model: string;
}

import { PRESETS, getPresetPrompt } from './presets';

const responseError = async (provider: string, response: Response): Promise<Error> => {
    const status = `${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
    const rawBody = (await response.text()).trim();
    let reason = '';

    try {
        const body = JSON.parse(rawBody);
        reason = body?.error?.message || body?.message || body?.error || '';
    } catch {
        reason = rawBody;
    }

    const safeReason = typeof reason === 'string'
        ? reason.replace(/\s+/g, ' ').slice(0, 500)
        : '';

    return new Error(`${provider} request failed (${status})${safeReason ? `: ${safeReason}` : '.'}`);
};

const requireApiKey = (apiKey: string, provider: string): string => {
    const value = apiKey.trim();
    if (!value) throw new Error(`${provider} API key is missing.`);
    return value;
};

const getLocalEndpoint = (settings: AppSettings): URL => {
    const configuredUrl = settings.localBaseUrl.trim() || 'http://localhost:1234/v1/chat/completions';
    let endpoint: URL;
    try {
        endpoint = new URL(configuredUrl);
    } catch {
        throw new Error('Local endpoint must be a valid localhost URL.');
    }

    if (!['http:', 'https:'].includes(endpoint.protocol) ||
        !['localhost', '127.0.0.1'].includes(endpoint.hostname) ||
        endpoint.username || endpoint.password) {
        throw new Error('Local endpoint must use http(s) on localhost or 127.0.0.1 without embedded credentials.');
    }

    return endpoint;
};

// Helper to construct prompt with templating or default fallback
const constructPrompt = (request: LLMRequest): { system: string, user: string } => {
    const { text, style, settings } = request;
    const systemInstruction = settings.systemPrompt || "You are an expert tutor. Explain the user-selected text simply and accurately.";

    let stylePrompt = style;

    // 1. Check Custom Personas
    const persona = settings.customPersonas?.find(p => p.id === style);
    if (persona) {
        stylePrompt = persona.prompt;
    } else {
        // 2. Check Presets
        const presetPrompt = getPresetPrompt(style);
        if (presetPrompt) {
            stylePrompt = presetPrompt;
        }
    }

    const hasTemplate = stylePrompt.includes('{{text}}');

    if (hasTemplate) {
        // User defined template
        const finalPrompt = stylePrompt.replace(/{{text}}/g, text);

        return { system: systemInstruction, user: finalPrompt };
    } else {
        const userPrompt = `Task: ${stylePrompt}.\nSelected Text: "${text}"`;
        return { system: systemInstruction, user: userPrompt };
    }
};

export class GeminiProvider implements LLMProviderInterface {
    async test(settings: AppSettings): Promise<ProviderTestResult> {
        const apiKey = requireApiKey(settings.geminiApiKey, 'Gemini');
        const model = getCloudModel('gemini', settings.customModelName).replace(/^models\//, '');
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}`, {
            headers: { 'x-goog-api-key': apiKey },
        });

        if (!response.ok) throw await responseError('Gemini', response);
        return { model };
    }

    async generate(request: LLMRequest): Promise<void> {
        const { settings, onUpdate, signal } = request;
        const apiKey = requireApiKey(settings.geminiApiKey, 'Gemini');

        const modelObj = getCloudModel('gemini', settings.customModelName).replace(/^models\//, '');
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelObj)}:streamGenerateContent`;

        const { system, user } = constructPrompt(request);

        const prompt = `${system}\n${user}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
            },
            signal,
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) {
            throw await responseError('Gemini', response);
        }

        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        // Parse JSON stream (Gemini sends valid JSON objects but likely comma separated or in a list format if using specific endpoints, 
        // but streamGenerateContent sends chunks of JSON)

        let braceCount = 0;
        let jsonBuffer = '';
        let startedObject = false;
        let inString = false;
        let isEscaped = false;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunkStr = decoder.decode(value, { stream: true });
            for (const char of chunkStr) {

                if (!startedObject) {
                    // Look for start of object
                    if (char === '{') {
                        startedObject = true;
                        braceCount = 1;
                        jsonBuffer = '{';
                        inString = false;
                        isEscaped = false;
                    }
                    // Ignore everything else ([, ], whitespace, comma)
                } else {
                    jsonBuffer += char;

                    // String handling to ignore braces inside strings
                    if (inString) {
                        if (isEscaped) {
                            isEscaped = false;
                        } else if (char === '\\') {
                            isEscaped = true;
                        } else if (char === '"') {
                            inString = false;
                        }
                    } else {
                        // Not in string
                        if (char === '"') {
                            inString = true;
                        } else if (char === '{') {
                            braceCount++;
                        } else if (char === '}') {
                            braceCount--;
                            if (braceCount === 0) {
                                // Complete object found
                                try {
                                    const json = JSON.parse(jsonBuffer);
                                    const parts = json.candidates?.[0]?.content?.parts || [];
                                    // Join all text parts, sometimes text is split across parts
                                    const candidateText = parts.map((p: any) => p.text || '').join('');

                                    if (candidateText) {
                                        onUpdate(candidateText);
                                    }
                                } catch (e) {
                                    if (settings.debugMode) console.warn("Learning Copilot: unable to parse a Gemini stream chunk", e);
                                }
                                startedObject = false;
                                jsonBuffer = '';
                            }
                        }
                    }
                }
            }
        }
    }
}


export class OpenAIProvider implements LLMProviderInterface {
    async test(settings: AppSettings): Promise<ProviderTestResult> {
        const apiKey = requireApiKey(settings.openaiApiKey, 'OpenAI');
        const model = getCloudModel('openai', settings.customModelName);
        const response = await fetch(`https://api.openai.com/v1/models/${encodeURIComponent(model)}`, {
            headers: { 'Authorization': `Bearer ${apiKey}` },
        });

        if (!response.ok) throw await responseError('OpenAI', response);
        return { model };
    }

    async generate(request: LLMRequest): Promise<void> {
        const { settings, onUpdate, signal } = request;
        const apiKey = requireApiKey(settings.openaiApiKey, 'OpenAI');

        const model = getCloudModel('openai', settings.customModelName);
        const { system, user } = constructPrompt(request);

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            signal,
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: "system", content: system },
                    { role: "user", content: user }
                ],
                reasoning_effort: 'none',
                stream: true
            })
        });

        if (!response.ok) throw await responseError('OpenAI', response);
        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                const trimmed = line.trim();
                if (trimmed.startsWith('data: ')) {
                    const data = trimmed.slice(6);
                    if (data === '[DONE]') continue;
                    try {
                        const json = JSON.parse(data);
                        const chunk = json.choices?.[0]?.delta?.content;
                        if (chunk) onUpdate(chunk);
                    } catch (e) { }
                }
            }
        }
    }
}

export class AnthropicProvider implements LLMProviderInterface {
    async test(settings: AppSettings): Promise<ProviderTestResult> {
        const apiKey = requireApiKey(settings.anthropicApiKey, 'Anthropic');
        const model = getCloudModel('anthropic', settings.customModelName);
        const response = await fetch(`https://api.anthropic.com/v1/models/${encodeURIComponent(model)}`, {
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
            },
        });

        if (!response.ok) throw await responseError('Anthropic', response);
        return { model };
    }

    async generate(request: LLMRequest): Promise<void> {
        const { settings, onUpdate, signal } = request;
        const apiKey = requireApiKey(settings.anthropicApiKey, 'Anthropic');

        const model = getCloudModel('anthropic', settings.customModelName);
        const { system, user } = constructPrompt(request);

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
            },
            signal,
            body: JSON.stringify({
                model: model,
                max_tokens: 1024,
                system: system, // Anthropic supports top-level system parameter
                messages: [{ role: "user", content: user }],
                stream: true
            })
        });

        if (!response.ok) throw await responseError('Anthropic', response);
        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processEventLine = (line: string) => {
            if (!line.startsWith('data: ')) return;

            const data = line.slice(6).trim();
            if (!data) return;

            const event = JSON.parse(data);
            if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
                onUpdate(event.delta.text);
            } else if (event.type === 'error') {
                throw new Error(event.error?.message || 'Anthropic streaming error.');
            }
        };

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                processEventLine(line.trim());
            }
        }

        const finalLine = buffer.trim();
        if (finalLine) processEventLine(finalLine);
    }
}

export class LocalProvider implements LLMProviderInterface {
    async test(settings: AppSettings): Promise<ProviderTestResult> {
        const endpoint = getLocalEndpoint(settings);
        const model = settings.localModel.trim();
        if (!model) throw new Error('Local model name is missing.');

        const isChatApi = endpoint.pathname.includes('/chat/') || endpoint.pathname.includes('chat/completions');
        const isOllamaApi = endpoint.pathname.startsWith('/api/');
        const body = isChatApi
            ? {
                model,
                messages: [{ role: 'user', content: 'Reply with OK.' }],
                max_tokens: 1,
                stream: false,
            }
            : isOllamaApi ? {
                model,
                prompt: 'Reply with OK.',
                stream: false,
                options: { num_predict: 1 },
            } : {
                model,
                prompt: 'Reply with OK.',
                max_tokens: 1,
                stream: false,
            };

        const response = await fetch(endpoint.toString(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!response.ok) throw await responseError('Local model', response);
        return { model };
    }

    async generate(request: LLMRequest): Promise<void> {
        const { settings, onUpdate, signal } = request;
        const baseUrl = getLocalEndpoint(settings).toString();
        const model = settings.localModel || 'local-model';

        const { system, user } = constructPrompt(request);

        // Determine if we should use 'messages' (Chat API) or 'prompt' (Completion API)
        // Heuristic: If URL contains 'chat', assume Chat API. Otherwise default to 'prompt' (safer for generic/legacy)
        const isChatApi = baseUrl.includes('/chat/') || baseUrl.includes('chat/completions');

        const body: any = {
            model: model,
            stream: true
        };

        if (isChatApi) {
            body.messages = [
                { role: "system", content: system },
                { role: "user", content: user }
            ];
        } else {
            // Legacy/Completion API (Ollama /api/generate, OpenAI /v1/completions)
            // System prompt usually prepended or part of a template in legacy
            body.prompt = `${system}\n\n${user}`;
        }

        const response = await fetch(baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            signal,
            body: JSON.stringify(body)
        });

        if (!response.ok) throw await responseError('Local model', response);
        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        let isThinking = false;
        let hasSeenThinkingTags = false;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;

                // 1. Try OpenAI SSE (standard for /v1/chat/completions)
                if (trimmed.startsWith('data: ')) {
                    const data = trimmed.slice(6);
                    if (data === '[DONE]') continue;
                    try {
                        const json = JSON.parse(data);
                        let chunk = json.choices?.[0]?.delta?.content || json.choices?.[0]?.text;

                        if (chunk) {
                            // Detect Thinking/Analysis block start
                            if (chunk.includes('analysis<|message|>') || chunk.includes('<|channel|>analysis')) {
                                isThinking = true;
                                hasSeenThinkingTags = true;
                            }
                            // Detect Final Response block start
                            if (chunk.includes('final<|message|>') || chunk.includes('<|channel|>final')) {
                                isThinking = false;
                                continue;
                            }

                            if (isThinking) continue;

                            // Clean up artifacts
                            // Strip special tags (safe for all models)
                            let cleanChunk = chunk.replace(/<\|.*?\|>/g, '');

                            // Only apply aggressive keyword cleaning if we are dealing with a "thinking" model structure
                            if (hasSeenThinkingTags) {
                                if (['analysis', 'final', 'assistant', 'assistantfinal'].includes(cleanChunk.trim())) {
                                    continue;
                                }
                                if (cleanChunk.startsWith('analysis')) {
                                    cleanChunk = cleanChunk.replace(/^analysis/, '');
                                }
                            }

                            if (cleanChunk) onUpdate(cleanChunk);
                        }
                    } catch (e) {
                        // ignore
                    }
                    continue;
                }

                // 2. Try Raw JSON (Ollama style, or non-SSE endpoints)
                try {
                    const json = JSON.parse(trimmed);
                    // Ollama uses 'response'; others might use 'content' or 'text'
                    let chunk = json.response || json.content || json.choices?.[0]?.text || json.choices?.[0]?.delta?.content;

                    if (chunk) {
                        // Detect Thinking/Analysis block start
                        if (chunk.includes('analysis<|message|>') || chunk.includes('<|channel|>analysis')) {
                            isThinking = true;
                            hasSeenThinkingTags = true;
                        }
                        // Detect Final Response block start
                        if (chunk.includes('final<|message|>') || chunk.includes('<|channel|>final')) {
                            isThinking = false;
                            continue;
                        }

                        if (isThinking) continue;

                        let cleanChunk = chunk.replace(/<\|.*?\|>/g, '');

                        // Only apply aggressive keyword cleaning if we are dealing with a "thinking" model structure
                        if (hasSeenThinkingTags) {
                            if (['analysis', 'final', 'assistant', 'assistantfinal'].includes(cleanChunk.trim())) {
                                continue;
                            }
                            if (cleanChunk.startsWith('analysis')) {
                                cleanChunk = cleanChunk.replace(/^analysis/, '');
                            }
                        }

                        if (cleanChunk) onUpdate(cleanChunk);
                    }
                } catch (e) {
                    // ignore
                }
            }
        }
    }
}

export const getProvider = (type: LLMProvider): LLMProviderInterface => {
    switch (type) {
        case 'gemini': return new GeminiProvider();
        case 'openai': return new OpenAIProvider();
        case 'anthropic': return new AnthropicProvider();
        case 'local': return new LocalProvider();
        default: throw new Error(`Unsupported provider: ${type}`);
    }
};
