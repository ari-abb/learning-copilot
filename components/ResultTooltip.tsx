import * as React from 'react';
import { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { PRESETS } from '@/utils/presets';
import { getPanelFontSize, type InterfaceScale } from '@/utils/ui-sizing';
import copilotLogo from '@/assets/copilot.svg';

interface ResultTooltipProps {
    content: string;
    selectedText: string;
    onClose: () => void;
    isLoading?: boolean;
    onCancel?: () => void;
    onStyleChange: (style: string) => void;
    currentStyle: string;
    onDragStart?: (e: React.MouseEvent) => void;
    onResizeStart?: (e: React.MouseEvent) => void;
    width?: number;
    height?: number;
    interfaceScale: InterfaceScale;
    customPersonas?: Array<{ id: string; name: string }>;
    onExplain: () => void;
}

const ResultTooltip: React.FC<ResultTooltipProps> = ({
    content,
    selectedText,
    onClose,
    isLoading,
    onCancel,
    onStyleChange,
    currentStyle,
    onDragStart,
    onResizeStart,
    width,
    height,
    interfaceScale,
    customPersonas,
    onExplain,
}) => {
    const bottomRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom as content streams in
    useEffect(() => {
        if (isLoading && bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'auto' });
        }
    }, [content, isLoading]);

    const preview = `${selectedText.slice(0, 80)}${selectedText.length > 80 ? '…' : ''}`;
    const bodyFontSize = getPanelFontSize(width || 360, interfaceScale);
    const panelStyle = {
        width: width || 360,
        height: height || 320,
        '--lc-body-font-size': `${bodyFontSize}px`,
    } as React.CSSProperties;

    return (
        <div
            style={panelStyle}
            role="dialog"
            aria-label="Learning Copilot explanation"
            aria-busy={isLoading}
            className="learning-copilot-result relative rounded-2xl bg-glass-surface backdrop-blur-2xl shadow-glass-lg border border-glass-border ring-1 ring-glass-border flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 origin-top font-sans text-white"
        >
            {/* Header */}
            <div
                className="lc-panel-header flex items-center justify-between px-4 py-3 border-b border-glass-border bg-glass-highlight cursor-grab active:cursor-grabbing shrink-0"
                onMouseDown={onDragStart}
            >
                <div className="flex min-w-0 items-center gap-2">
                    <div className="lc-panel-logo w-7 h-7 shrink-0 rounded-lg bg-white/10 flex items-center justify-center shadow-lg shadow-purple-500/10 overflow-hidden p-1">
                        <img src={copilotLogo} alt="" className="w-full h-full object-contain" />
                    </div>
                    <span className="lc-panel-title font-bold text-sm tracking-tight bg-clip-text text-transparent bg-gradient-tooltip-text app-name-short"></span>
                </div>

                <div className="lc-panel-controls flex min-w-0 items-center gap-1.5" onMouseDown={(e) => e.stopPropagation()}>
                    <select
                        value={currentStyle}
                        onChange={(e) => onStyleChange(e.target.value)}
                        aria-label="Explanation style"
                        className="lc-style-select min-w-0 max-w-32 bg-input-bg border border-glass-border text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none cursor-pointer hover:bg-black/30 transition-colors"
                        style={{ backgroundImage: 'none' }}
                    >
                        <optgroup label="Presets">
                            {PRESETS.map(preset => (
                                <option key={preset.id} value={preset.id}>{preset.name}</option>
                            ))}
                        </optgroup>
                        {customPersonas && customPersonas.length > 0 && (
                            <optgroup label="Custom Personas">
                                {customPersonas.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </optgroup>
                        )}
                    </select>
                    <button
                        onClick={onClose}
                        type="button"
                        aria-label="Close Learning Copilot"
                        className="lc-close-button p-1 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="lc-result-body flex-1 p-4 text-gray-100 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent flex flex-col">
                <div className="text-gray-100 pb-3 flex-1" aria-live="polite">
                    {!content && isLoading ? (
                        <div className="flex h-full min-h-32 items-center justify-center gap-3 text-gray-300" role="status">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden="true" />
                            Writing your explanation…
                        </div>
                    ) : !content ? (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-gray-300">
                            <p className="mb-2 font-semibold text-white">Ready for the new selection</p>
                            <p className="line-clamp-3">“{preview}”</p>
                        </div>
                    ) : (
                      <ReactMarkdown
                        components={{
                            p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 space-y-1 text-gray-200" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-4 space-y-1 text-gray-200" {...props} />,
                            li: ({ node, ...props }) => <li className="pl-1 marker:text-white/50" {...props} />,
                            h1: ({ node, ...props }) => <h1 className="text-[1.45em] font-bold mb-3 mt-5 text-white tracking-tight drop-shadow-sm" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-[1.25em] font-bold mb-3 mt-4 text-white tracking-tight" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-[1.1em] font-bold mb-2 mt-4 text-white/90" {...props} />,
                            strong: ({ node, ...props }) => <strong className="font-bold text-white drop-shadow-sm" {...props} />,
                            em: ({ node, ...props }) => <em className="italic text-gray-200" {...props} />,
                            blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-white/30 pl-4 italic my-3 text-gray-300" {...props} />,
                            a: ({ node, ...props }) => <a className="text-blue-300 hover:text-blue-200 hover:underline" target="_blank" rel="noreferrer noopener" {...props} />,
                            code: ({ node, ...props }) => <code className="bg-white/10 px-1.5 py-0.5 rounded text-[0.82em] font-mono text-pink-200 border border-white/5" {...props} />,
                        }}
                      >
                        {content}
                      </ReactMarkdown>
                    )}
                </div>

                <div className="mt-3 flex justify-center pb-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {isLoading && onCancel ? (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[0.9em] font-medium text-white transition-colors hover:bg-white/15"
                        >
                            Stop generating
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={onExplain}
                            className="group flex items-center gap-1.5 px-4 py-2 bg-gradient-btn-primary hover:bg-gradient-btn-hover text-white text-[0.9em] font-medium rounded-full shadow-lg shadow-glow-purple border border-glass-border transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-12 transition-transform"><path d="M21 12a9 9 0 1 1-6.219-8.56" /><path d="M12 3v9" /></svg>
                            {content ? 'Explain again' : 'Explain selection'}
                        </button>
                    )}
                </div>

                <div ref={bottomRef} />

                {/* Resize Handle */}
                <div
                    className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize flex items-end justify-end p-1 text-white/30 hover:text-white/80 transition-colors"
                    onMouseDown={onResizeStart}
                    title="Drag to resize"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v6" /><path d="M15 21h6" /><path d="M21 3v6" opacity="0" /><path d="M3 21h6" opacity="0" /><path d="M14.5 14.5l6.5 6.5" /></svg>
                </div>
            </div>
        </div>
    );
};

export default ResultTooltip;
