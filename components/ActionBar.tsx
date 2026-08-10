import * as React from 'react';
import { PRESETS } from '@/utils/presets';
import type { InterfaceScale } from '@/utils/ui-sizing';

interface ActionBarProps {
    onExplain: () => void;
    onCopy: () => void;
    selectedStyle: string;
    onStyleChange: (style: string) => void;
    interfaceScale: InterfaceScale;
    customPersonas?: Array<{ id: string; name: string }>;
}

const ActionBar: React.FC<ActionBarProps> = ({
    onExplain,
    onCopy,
    selectedStyle,
    onStyleChange,
    interfaceScale,
    customPersonas,
}) => {
    const isLarge = interfaceScale === 'large';
    const isCompact = interfaceScale === 'compact';

    return (
        <div
            role="toolbar"
            aria-label="Learning Copilot selection actions"
            className={`flex items-center rounded-full bg-gradient-action-bar backdrop-blur-xl shadow-glass-md border border-glass-border ring-1 ring-glass-border animate-in fade-in zoom-in duration-200 scale-100 origin-center select-none ${isLarge ? 'gap-2 p-1.5' : 'gap-1 p-1'}`}
        >
            <select
                value={selectedStyle}
                onChange={(event) => onStyleChange(event.target.value)}
                aria-label="Explanation style"
                className={`bg-white/8 border-0 text-white font-medium rounded-full focus:outline-none focus:ring-1 focus:ring-white/30 cursor-pointer hover:bg-white/15 transition-colors appearance-none ${isLarge ? 'text-xs pl-3 pr-2 py-1.5' : 'text-[11px] pl-2.5 pr-1.5 py-1'}`}
                style={{ backgroundImage: 'none', maxWidth: isCompact ? '78px' : isLarge ? '100px' : '88px' }}
                title="Select explanation style"
            >
                <optgroup label="Presets" className="text-gray-900">
                    {PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id}>{preset.name}</option>
                    ))}
                </optgroup>
                {customPersonas && customPersonas.length > 0 && (
                    <optgroup label="Custom Personas" className="text-gray-900">
                        {customPersonas.map((persona) => (
                            <option key={persona.id} value={persona.id}>{persona.name}</option>
                        ))}
                    </optgroup>
                )}
            </select>

            <button
                onClick={onExplain}
                type="button"
                className={`flex items-center bg-white/15 hover:bg-white/25 text-white font-semibold rounded-full shadow-sm transition-all active:scale-95 group backdrop-blur-sm ${isLarge ? 'gap-1.5 px-4 py-2 text-sm' : 'gap-1 px-3 py-1.5 text-xs'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width={isLarge ? 16 : 14} height={isLarge ? 16 : 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-12 transition-transform drop-shadow-md"><path d="M21 12a9 9 0 1 1-6.219-8.56" /><path d="M12 3v9" /></svg>
                Explain
            </button>

            <div className={`${isLarge ? 'h-5 mx-0.5' : 'h-4'} w-px bg-white/20`} />

            <button
                onClick={onCopy}
                type="button"
                aria-label="Copy selected text"
                className={`${isLarge ? 'p-2.5' : 'p-1.5'} text-white/75 hover:text-white hover:bg-white/15 rounded-full transition-all active:scale-95 backdrop-blur-sm`}
                title="Copy selected text"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width={isLarge ? 16 : 14} height={isLarge ? 16 : 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-sm"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
            </button>
        </div>
    );
};

export default ActionBar;
