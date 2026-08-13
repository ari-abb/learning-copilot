import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { settings, defaultSettings, withDefaultSettings } from '@/utils/storage';
import type { AppSettings, LLMProvider } from '@/utils/storage';
import type { InterfaceScale } from '@/utils/ui-sizing';
import { DEFAULT_CLOUD_MODELS } from '@/utils/models';
import type { ProviderTestRequest, ProviderTestResponse } from '@/utils/runtime-messages';
import '@/assets/style.css'; // Ensure global styles are available
import copilotLogo from '@/assets/copilot.svg';

type ProviderTestState =
  | { status: 'idle'; message: '' }
  | { status: 'testing'; message: string }
  | { status: 'success' | 'error'; message: string };

const providerLabels: Record<LLMProvider, string> = {
  gemini: 'Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  local: 'Local model',
};

type CloudProvider = Exclude<LLMProvider, 'local'>;

const providerApiKeyPages: Record<CloudProvider, { href: string; label: string }> = {
  gemini: { href: 'https://aistudio.google.com/app/apikey', label: 'Google AI Studio' },
  openai: { href: 'https://platform.openai.com/api-keys', label: 'OpenAI Platform' },
  anthropic: { href: 'https://platform.claude.com/settings/keys', label: 'Claude Platform' },
};

const ApiKeyHelp = ({ provider, id }: { provider: CloudProvider; id: string }) => {
  const keyPage = providerApiKeyPages[provider];
  return (
    <p id={id} className="text-xs text-gray-500">
      New to API keys? Create or manage one in{' '}
      <a href={keyPage.href} target="_blank" rel="noreferrer" className="text-purple-400 hover:underline">
        {keyPage.label}
      </a>. Provider charges or quotas may apply.
    </p>
  );
};

const interfaceScaleOptions: Array<{ id: InterfaceScale; label: string; description: string }> = [
  { id: 'compact', label: 'Compact', description: 'Smallest pill, panel, and text' },
  { id: 'balanced', label: 'Balanced', description: 'Responsive everyday size' },
  { id: 'large', label: 'Large', description: 'More spacious and easier to read' },
];

const hasProviderConfiguration = (config: AppSettings) => {
  if (config.provider === 'local') return Boolean(config.localBaseUrl.trim() && config.localModel.trim());
  return Boolean({
    gemini: config.geminiApiKey,
    openai: config.openaiApiKey,
    anthropic: config.anthropicApiKey,
  }[config.provider].trim());
};

function App() {
  const [config, setConfig] = useState<AppSettings>(defaultSettings);
  const [status, setStatus] = useState<string>('');
  const [providerTest, setProviderTest] = useState<ProviderTestState>({ status: 'idle', message: '' });
  const [activeTab, setActiveTab] = useState<'guide' | 'settings' | 'personas'>('guide');
  const providerTestId = useRef(0);


  // New functions for persona management
  const addPersona = () => {
    const newPersona = { id: crypto.randomUUID(), name: 'My explanation style', prompt: 'Explain clearly, define unfamiliar terms, and include one practical example.' };
    setConfig(prev => ({ ...prev, customPersonas: [...(prev.customPersonas || []), newPersona] }));
  };

  const removePersona = (id: string) => {
    setConfig(prev => ({ ...prev, customPersonas: prev.customPersonas?.filter(p => p.id !== id) }));
  };

  const updatePersona = (id: string, field: 'name' | 'prompt', value: string) => {
    setConfig(prev => ({
      ...prev,
      customPersonas: prev.customPersonas?.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  useEffect(() => {
    settings.getValue().then((val) => {
      const stored = withDefaultSettings(val);
      setConfig(stored);
      if (hasProviderConfiguration(stored)) setActiveTab('settings');
    });
  }, []);

  const saveSettings = async () => {
    await settings.setValue(config);
    setStatus('Saved!');
    setTimeout(() => setStatus(''), 2000);
  };

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    providerTestId.current += 1;
    setProviderTest({ status: 'idle', message: '' });
  };

  const testProvider = async () => {
    const testId = ++providerTestId.current;
    setProviderTest({
      status: 'testing',
      message: config.provider === 'local' ? 'Testing local model connection…' : 'Verifying key and model access…',
    });

    try {
      const request: ProviderTestRequest = { action: 'test-provider', settings: config };
      const response = await browser.runtime.sendMessage(request) as ProviderTestResponse | undefined;

      if (testId !== providerTestId.current) return;
      if (!response) throw new Error('The extension background service did not respond.');
      if (!response.ok) throw new Error(response.error);

      setProviderTest({
        status: 'success',
        message: `${providerLabels[config.provider]} successfully connected to ${response.model}.`,
      });
    } catch (error) {
      if (testId !== providerTestId.current) return;
      setProviderTest({
        status: 'error',
        message: error instanceof Error ? error.message : 'The provider test failed for an unknown reason.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-glass-surface font-sans text-white selection:bg-purple-500 selection:text-white">
      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-blue-900/20 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col min-h-screen">

        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-12 sm:mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 shadow-lg shadow-glow-purple flex items-center justify-center overflow-hidden p-1.5">
              <img src={copilotLogo} alt="" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-tooltip-text tracking-tight app-name"></h1>
          </div>
          <nav role="tablist" aria-label="Learning Copilot settings" className="flex w-full sm:w-auto items-center gap-1 bg-glass-highlight backdrop-blur-md rounded-full p-1 border border-glass-border">
            <button
              onClick={() => setActiveTab('guide')}
              role="tab"
              aria-selected={activeTab === 'guide'}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === 'guide' ? 'bg-white !text-black shadow-sm' : 'text-white/70 hover:text-white hover:bg-glass-highlight'}`}
            >
              Guide
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              role="tab"
              aria-selected={activeTab === 'settings'}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === 'settings' ? 'bg-white !text-black shadow-sm' : 'text-white/70 hover:text-white hover:bg-glass-highlight'}`}
            >
              Settings
            </button>
            <button
              onClick={() => setActiveTab('personas')}
              role="tab"
              aria-selected={activeTab === 'personas'}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === 'personas' ? 'bg-white !text-black shadow-sm' : 'text-white/70 hover:text-white hover:bg-glass-highlight'}`}
            >
              Personas
            </button>
          </nav>
        </header>

        {/* Content */}
        <main className="flex-1" role="tabpanel">
          {activeTab === 'guide' ? (
            <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h2 className="text-4xl sm:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/50 drop-shadow-sm">
                  Turn difficult passages into clear explanations.
                </h2>
                <p className="text-lg text-gray-400 leading-relaxed">
                  Select a passage on almost any webpage, choose an explanation style, and learn without breaking your reading flow.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="px-8 py-3 bg-white text-black font-semibold rounded-full shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] hover:bg-gray-100 transition-all active:scale-95"
                  >
                    Get Started
                  </button>
                </div>
              </div>

              {/* Visual Guide */}
              <div className="grid md:grid-cols-3 gap-6 pt-8">
                {[
                  { title: "Select", desc: "Highlight any text on any webpage.", icon: "M13.12 2.062a5.5 5.5 0 0 1 8.818 0l2.872 2.872a2 2 0 0 1 0 2.828L13.629 18.943a4 4 0 0 1-1.62 1.002l-6.142 2.103a1.5 1.5 0 0 1-1.93-1.93l2.103-6.142a4 4 0 0 1 1.002-1.62L13.12 2.062z" },
                  { title: "Explain", desc: "Click the Learning Copilot action that appears.", icon: "M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" },
                  { title: "Understand", desc: "Read simpler insights instantly.", icon: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" },
                ].map((step, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-glass-highlight border border-glass-border hover:bg-white/10 transition-colors backdrop-blur-sm group">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 border border-glass-highlight shadow-inner">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300"><path d={step.icon} /></svg>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'personas' ? (
            <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 pb-20">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Explanation personas</h2>
                <p className="text-gray-400">Create reusable instructions for the tone, depth, and structure you prefer.</p>
              </div>

              <div className="space-y-4">
                {(!config.customPersonas || config.customPersonas.length === 0) && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-gray-400">
                    No custom personas yet. The built-in Simple, Like a 5yo, Fun &amp; Sarcastic, and Academic styles are ready to use.
                  </div>
                )}
                {config.customPersonas?.map((persona) => (
                  <div key={persona.id} className="bg-glass-highlight border border-glass-border rounded-2xl p-6 flex gap-4 items-start group hover:bg-white/10 transition-colors">
                    <div className="flex-1 space-y-3">
                      <input
                        value={persona.name}
                        onChange={(e) => updatePersona(persona.id, 'name', e.target.value)}
                        aria-label="Persona name"
                        className="bg-transparent text-xl font-bold text-white focus:outline-none focus:border-b border-glass-border w-full pb-1 placeholder-white/30"
                        placeholder="Persona Name"
                      />
                      <textarea
                        value={persona.prompt}
                        onChange={(e) => updatePersona(persona.id, 'prompt', e.target.value)}
                        aria-label={`Instructions for ${persona.name || 'persona'}`}
                        className="w-full bg-input-bg rounded-lg p-3 text-sm text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none h-20 placeholder-white/20"
                        placeholder="Enter prompt instructions..."
                      />
                    </div>
                    <button
                      onClick={() => removePersona(persona.id)}
                      type="button"
                      aria-label={`Delete ${persona.name || 'persona'}`}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                    </button>
                  </div>
                ))}

                <button
                  onClick={addPersona}
                  className="w-full py-4 border-2 border-dashed border-glass-border rounded-2xl text-gray-400 hover:text-white hover:border-glass-border hover:bg-glass-highlight transition-all flex items-center justify-center gap-2 font-medium"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  Create New Persona
                </button>
              </div>

              {/* Footer/Save (Shared) */}
              <div className="bg-glass-highlight backdrop-blur-xl border border-glass-border p-6 rounded-2xl flex items-center justify-end mt-8 sticky bottom-6 shadow-2xl z-10">
                <button
                  onClick={saveSettings}
                  disabled={status === 'Saved!'}
                  className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${status === 'Saved!'
                    ? 'bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                    : 'bg-white text-black hover:bg-gray-100 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]'}`}
                >
                  {status === 'Saved!' ? (
                    <span className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      Saved
                    </span>
                  ) : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 pb-20">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Connect your AI provider</h2>
                <p className="text-gray-400">Choose a provider, test the connection, then save.</p>
              </div>

              {/* Settings Card */}
              <div className="bg-glass-highlight backdrop-blur-xl border border-glass-border rounded-3xl overflow-hidden shadow-2xl">
                <div className="p-8 space-y-8">

                  <div className="rounded-2xl border border-blue-400/20 bg-blue-400/10 p-4 text-sm leading-relaxed text-blue-100">
                    When you click <strong>Explain</strong>, only the text you selected and your prompt instructions are sent directly to the AI provider you choose. API keys and settings are stored locally in Chrome; the selected cloud provider receives its key for authentication. The provider's privacy policy applies to requests sent to it.
                  </div>

                  {/* Provider */}
                  <div className="space-y-3">
                    <span className="text-sm font-medium text-gray-300 uppercase tracking-wider">1. AI service provider</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'gemini', label: 'Gemini' },
                        { id: 'openai', label: 'OpenAI' },
                        { id: 'anthropic', label: 'Claude' },
                        { id: 'local', label: 'Local' },
                      ].map((p) => (
                        <button
                          key={p.id}
                          onClick={() => updateField('provider', p.id as LLMProvider)}
                          type="button"
                          aria-pressed={config.provider === p.id}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 border ${config.provider === p.id
                            ? 'bg-purple-600 border-purple-500 text-white shadow-glow-purple'
                            : 'bg-glass-highlight border-glass-highlight text-gray-400 hover:bg-white/10 hover:text-white'}`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Fields */}
                  <div className="space-y-6 animate-in fade-in duration-300">
                    {config.provider === 'gemini' && (
                      <div className="space-y-2">
                        <label htmlFor="gemini-api-key" className="text-sm font-medium text-gray-300">Gemini API key</label>
                        <input
                          id="gemini-api-key"
                          type="password"
                          aria-describedby="gemini-api-key-help"
                          value={config.geminiApiKey}
                          onChange={(e) => updateField('geminiApiKey', e.target.value)}
                          placeholder="AIzaSy..."
                          className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all"
                        />
                        <ApiKeyHelp provider="gemini" id="gemini-api-key-help" />
                      </div>
                    )}

                    {config.provider === 'openai' && (
                      <div className="space-y-2">
                        <label htmlFor="openai-api-key" className="text-sm font-medium text-gray-300">OpenAI API key</label>
                        <input
                          id="openai-api-key"
                          type="password"
                          aria-describedby="openai-api-key-help"
                          value={config.openaiApiKey}
                          onChange={(e) => updateField('openaiApiKey', e.target.value)}
                          placeholder="sk-..."
                          className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                        />
                        <ApiKeyHelp provider="openai" id="openai-api-key-help" />
                      </div>
                    )}

                    {config.provider === 'anthropic' && (
                      <div className="space-y-2">
                        <label htmlFor="anthropic-api-key" className="text-sm font-medium text-gray-300">Anthropic API key</label>
                        <input
                          id="anthropic-api-key"
                          type="password"
                          aria-describedby="anthropic-api-key-help"
                          value={config.anthropicApiKey}
                          onChange={(e) => updateField('anthropicApiKey', e.target.value)}
                          placeholder="sk-ant-..."
                          className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-mono"
                        />
                        <ApiKeyHelp provider="anthropic" id="anthropic-api-key-help" />
                      </div>
                    )}

                    {/* Local LLM Config */}
                    {config.provider === 'local' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label htmlFor="local-base-url" className="text-sm font-medium text-gray-300">Local endpoint URL</label>
                          <input
                            id="local-base-url"
                            type="text"
                            value={config.localBaseUrl}
                            onChange={(e) => updateField('localBaseUrl', e.target.value)}
                            placeholder="http://localhost:1234/v1/chat/completions"
                            className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-mono"
                          />
                          <p className="text-xs text-gray-500">For store-safe local access, use an HTTP(S) endpoint on localhost or 127.0.0.1.</p>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="local-model" className="text-sm font-medium text-gray-300">Model name</label>
                          <input
                            id="local-model"
                            type="text"
                            value={config.localModel}
                            onChange={(e) => updateField('localModel', e.target.value)}
                            placeholder="llama3"
                            className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {/* Custom Model (Global for cloud providers) */}
                    {config.provider !== 'local' && (
                      <div className="space-y-2 pt-4 border-t border-glass-border">
                        <label htmlFor="custom-model" className="text-sm font-medium text-gray-300">Custom model name <span className="font-normal text-gray-500">(optional)</span></label>
                        <input
                          id="custom-model"
                          type="text"
                          value={config.customModelName}
                          onChange={(e) => updateField('customModelName', e.target.value)}
                          placeholder={DEFAULT_CLOUD_MODELS[config.provider as Exclude<LLMProvider, 'local'>]}
                          className="w-full bg-input-bg border border-glass-border rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500">Override the default model (e.g., use a newer or specific version).</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-glass-border pt-6">
                    <div>
                      <span id="interface-size-label" className="text-sm font-medium text-gray-300 uppercase tracking-wider">2. Interface size</span>
                      <p className="mt-1 text-xs text-gray-500">Text automatically shrinks as you narrow the result panel. Choose the preferred overall scale.</p>
                    </div>
                    <div role="radiogroup" aria-labelledby="interface-size-label" className="grid gap-2 sm:grid-cols-3">
                      {interfaceScaleOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={config.interfaceScale === option.id}
                          onClick={() => updateField('interfaceScale', option.id)}
                          className={`rounded-xl border p-3 text-left transition-all ${config.interfaceScale === option.id
                            ? 'border-purple-400 bg-purple-500/15 text-white shadow-glow-purple'
                            : 'border-glass-border bg-glass-highlight text-gray-400 hover:bg-white/10 hover:text-white'}`}
                        >
                          <span className="block text-sm font-semibold">{option.label}</span>
                          <span className="mt-1 block text-xs leading-snug text-current opacity-70">{option.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  </div>

                  {providerTest.status !== 'idle' && (
                    <div
                      role={providerTest.status === 'error' ? 'alert' : 'status'}
                      aria-live="polite"
                      className={`mx-8 mb-6 rounded-xl border px-4 py-3 text-sm ${providerTest.status === 'success'
                        ? 'border-green-400/30 bg-green-400/10 text-green-200'
                        : providerTest.status === 'error'
                          ? 'border-red-400/30 bg-red-400/10 text-red-200'
                          : 'border-blue-400/30 bg-blue-400/10 text-blue-200'}`}
                    >
                      <span className="font-semibold">
                        {providerTest.status === 'success' ? 'Success: ' : providerTest.status === 'error' ? 'Error: ' : ''}
                      </span>
                      {providerTest.message}
                    </div>
                  )}

                  {/* Footer/Save */}
                <div className="bg-input-bg p-6 border-t border-glass-border flex flex-wrap items-center justify-between gap-4">
                  <label className="flex items-center gap-2 cursor-pointer group rounded-lg focus-within:ring-2 focus-within:ring-purple-400">
                    <div aria-hidden="true" className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ${config.debugMode ? 'bg-purple-600' : 'bg-gray-700'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${config.debugMode ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                    <input type="checkbox" role="switch" checked={config.debugMode} onChange={e => updateField('debugMode', e.target.checked)} className="sr-only" />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">Debug Mode</span>
                  </label>

                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={testProvider}
                      disabled={providerTest.status === 'testing'}
                      className="px-6 py-3 rounded-xl border border-purple-400/40 bg-purple-500/10 text-purple-100 font-semibold transition-all duration-300 hover:bg-purple-500/20 hover:border-purple-300/60 disabled:cursor-wait disabled:opacity-60"
                    >
                      {providerTest.status === 'testing'
                        ? 'Testing…'
                        : config.provider === 'local' ? 'Test Connection' : 'Test Key'}
                    </button>

                    <button
                      type="button"
                      onClick={saveSettings}
                      disabled={status === 'Saved!'}
                      className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${status === 'Saved!'
                        ? 'bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                        : 'bg-white text-black hover:bg-gray-100 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]'}`}
                    >
                      {status === 'Saved!' ? (
                        <span className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                          Saved
                        </span>
                      ) : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="text-center text-gray-600 text-sm mt-12 mb-8">
          <p>Made for curious readers.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
