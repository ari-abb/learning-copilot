import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import ActionBar from '@/components/ActionBar';
import ResultTooltip from '@/components/ResultTooltip';
import { defaultSettings, settings, withDefaultSettings, type AppSettings } from '@/utils/storage';
import type { ExplanationStreamRequest, ExplanationStreamResponse } from '@/utils/runtime-messages';
import {
  getActionBarSize,
  getDefaultPanelSize,
  normalizeInterfaceScale,
  PANEL_MIN_HEIGHT,
  PANEL_MIN_WIDTH,
} from '@/utils/ui-sizing';
import '../assets/style.css';

type Mode = 'action' | 'result';
type Position = { x: number; y: number };
type Size = { width: number; height: number };

const VIEWPORT_MARGIN = 12;

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(Math.max(value, minimum), Math.max(minimum, maximum));

const clampPosition = (position: Position, size: Size): Position => ({
  x: clamp(position.x, VIEWPORT_MARGIN, window.innerWidth - size.width - VIEWPORT_MARGIN),
  y: clamp(position.y, VIEWPORT_MARGIN, window.innerHeight - size.height - VIEWPORT_MARGIN),
});

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    let ui: Awaited<ReturnType<typeof createShadowRootUi>> | null = null;
    let updateContainerState: ((newText: string, newX: number, newY: number) => void) | null = null;
    let currentMode: Mode = 'action';
    let isUiMounted = false;
    let selectionTimer: number | undefined;

    const mountUI = async (x: number, y: number, selectedText: string) => {
      if (ui && isUiMounted && updateContainerState) {
        updateContainerState(selectedText, x, y);
        return;
      }

      if (ui) {
        ui.remove();
        ui = null;
        isUiMounted = false;
      }

      const Container = () => {
        const [mode, setMode] = React.useState<Mode>('action');
        const [text, setText] = React.useState(selectedText);
        const [result, setResult] = React.useState('');
        const [loading, setLoading] = React.useState(false);
        const [style, setStyle] = React.useState('simple');
        const [settingsData, setSettingsData] = React.useState<AppSettings | null>(null);
        const interfaceScale = normalizeInterfaceScale(settingsData?.interfaceScale ?? defaultSettings.interfaceScale);
        const actionBarSize = getActionBarSize(interfaceScale);
        const [pos, setPos] = React.useState(() => clampPosition({ x, y }, getActionBarSize(defaultSettings.interfaceScale)));
        const [size, setSize] = React.useState(() => getDefaultPanelSize(window.innerWidth, window.innerHeight, defaultSettings.interfaceScale, VIEWPORT_MARGIN));
        const [isDragging, setIsDragging] = React.useState(false);
        const [isResizing, setIsResizing] = React.useState(false);

        const activePortRef = React.useRef<ReturnType<typeof browser.runtime.connect> | null>(null);
        const requestIdRef = React.useRef(0);
        const dragStartRef = React.useRef({ x: 0, y: 0 });
        const uiStartRef = React.useRef({ x: 0, y: 0 });
        const sizeStartRef = React.useRef({ width: 0, height: 0 });
        const hasResizedRef = React.useRef(false);

        const disconnectActiveRequest = React.useCallback(() => {
          requestIdRef.current += 1;
          const port = activePortRef.current;
          activePortRef.current = null;
          if (port) {
            const cancelMessage: ExplanationStreamRequest = { action: 'cancel' };
            try { port.postMessage(cancelMessage); } catch { /* already disconnected */ }
            port.disconnect();
          }
        }, []);

        const removeUI = React.useCallback(() => {
          disconnectActiveRequest();
          if (!ui) return;
          ui.remove();
          ui = null;
          isUiMounted = false;
          updateContainerState = null;
        }, [disconnectActiveRequest]);

        React.useEffect(() => {
          let active = true;
          settings.getValue().then((value) => {
            if (!active) return;
            const completeSettings = withDefaultSettings(value);
            setSettingsData(completeSettings);
            setStyle(completeSettings.promptStyle || 'simple');
            if (!hasResizedRef.current) {
              setSize(getDefaultPanelSize(window.innerWidth, window.innerHeight, completeSettings.interfaceScale, VIEWPORT_MARGIN));
            }
          });
          return () => {
            active = false;
            disconnectActiveRequest();
          };
        }, [disconnectActiveRequest]);

        React.useEffect(() => {
          updateContainerState = (newText, newX, newY) => {
            setText(newText);
            disconnectActiveRequest();
            setLoading(false);
            setResult('');
            if (currentMode === 'action') {
              setPos(clampPosition({ x: newX, y: newY }, actionBarSize));
            }
          };
          return () => { updateContainerState = null; };
        }, [actionBarSize, disconnectActiveRequest]);

        React.useEffect(() => {
          currentMode = mode;
          const renderedSize = mode === 'action' ? actionBarSize : size;
          setPos((previous) => clampPosition(previous, renderedSize));
        }, [actionBarSize, mode, size]);

        React.useEffect(() => {
          const handleViewportChange = () => {
            setSize((previous) => ({
              width: Math.min(previous.width, Math.max(PANEL_MIN_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2)),
              height: Math.min(previous.height, Math.max(PANEL_MIN_HEIGHT, window.innerHeight - VIEWPORT_MARGIN * 2)),
            }));
            setPos((previous) => clampPosition(previous, mode === 'action' ? actionBarSize : size));
          };
          const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') removeUI();
          };
          window.addEventListener('resize', handleViewportChange);
          window.addEventListener('keydown', handleKeyDown);
          return () => {
            window.removeEventListener('resize', handleViewportChange);
            window.removeEventListener('keydown', handleKeyDown);
          };
        }, [actionBarSize, mode, removeUI, size]);

        const requestExplanation = React.useCallback(async (targetStyle: string) => {
          disconnectActiveRequest();
          const requestId = ++requestIdRef.current;
          setLoading(true);
          setResult('');

          const currentSettings = settingsData ?? withDefaultSettings(await settings.getValue());
          if (requestId !== requestIdRef.current) return;
          if (currentSettings.debugMode) {
            console.log('Learning Copilot: requesting explanation', { textLength: text.length, style: targetStyle });
          }

          const port = browser.runtime.connect({ name: 'llm-stream' });
          activePortRef.current = port;
          let finished = false;

          port.onMessage.addListener((message: ExplanationStreamResponse) => {
            if (requestId !== requestIdRef.current) return;
            if (message.type === 'chunk') {
              setResult((previous) => previous + message.chunk);
            } else if (message.type === 'error') {
              finished = true;
              setResult(`**Could not explain this selection.**\n\n${message.error}`);
              setLoading(false);
              activePortRef.current = null;
              port.disconnect();
            } else if (message.type === 'done') {
              finished = true;
              setLoading(false);
              activePortRef.current = null;
              port.disconnect();
            }
          });

          port.onDisconnect.addListener(() => {
            if (requestId !== requestIdRef.current || finished) return;
            activePortRef.current = null;
            setLoading(false);
            setResult((previous) => previous || '**The explanation stopped before it completed.**\n\nTry again when you are ready.');
          });

          const request: ExplanationStreamRequest = { action: 'explain', text, style: targetStyle };
          port.postMessage(request);
        }, [disconnectActiveRequest, settingsData, text]);

        const handleStop = () => {
          disconnectActiveRequest();
          setLoading(false);
          setResult((previous) => previous || 'Explanation stopped.');
        };

        const handleCopy = async () => {
          await navigator.clipboard.writeText(text);
          removeUI();
        };

        const handleDragStart = (event: React.MouseEvent) => {
          if (event.button !== 0) return;
          setIsDragging(true);
          dragStartRef.current = { x: event.clientX, y: event.clientY };
          uiStartRef.current = pos;
          event.preventDefault();
        };

        const handleResizeStart = (event: React.MouseEvent) => {
          if (event.button !== 0) return;
          setIsResizing(true);
          dragStartRef.current = { x: event.clientX, y: event.clientY };
          sizeStartRef.current = size;
          event.preventDefault();
          event.stopPropagation();
        };

        const handleGlobalMove = React.useCallback((event: MouseEvent) => {
          if (isDragging) {
            const next = {
              x: uiStartRef.current.x + event.clientX - dragStartRef.current.x,
              y: uiStartRef.current.y + event.clientY - dragStartRef.current.y,
            };
            setPos(clampPosition(next, mode === 'action' ? actionBarSize : size));
          } else if (isResizing) {
            hasResizedRef.current = true;
            const minimumWidth = Math.min(PANEL_MIN_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
            const minimumHeight = Math.min(PANEL_MIN_HEIGHT, window.innerHeight - VIEWPORT_MARGIN * 2);
            setSize({
              width: clamp(sizeStartRef.current.width + event.clientX - dragStartRef.current.x, minimumWidth, window.innerWidth - pos.x - VIEWPORT_MARGIN),
              height: clamp(sizeStartRef.current.height + event.clientY - dragStartRef.current.y, minimumHeight, window.innerHeight - pos.y - VIEWPORT_MARGIN),
            });
          }
        }, [actionBarSize, isDragging, isResizing, mode, pos, size]);

        React.useEffect(() => {
          if (!isDragging && !isResizing) return;
          const handleGlobalUp = () => {
            setIsDragging(false);
            setIsResizing(false);
          };
          window.addEventListener('mousemove', handleGlobalMove);
          window.addEventListener('mouseup', handleGlobalUp);
          return () => {
            window.removeEventListener('mousemove', handleGlobalMove);
            window.removeEventListener('mouseup', handleGlobalUp);
          };
        }, [handleGlobalMove, isDragging, isResizing]);

        const content = mode === 'result' ? (
          <ResultTooltip
            content={result}
            selectedText={text}
            onClose={removeUI}
            isLoading={loading}
            onCancel={handleStop}
            onStyleChange={setStyle}
            currentStyle={style}
            onDragStart={handleDragStart}
            onResizeStart={handleResizeStart}
            width={size.width}
            height={size.height}
            interfaceScale={interfaceScale}
            customPersonas={settingsData?.customPersonas || []}
            onExplain={() => requestExplanation(style)}
          />
        ) : (
          <ActionBar
            onExplain={() => {
              setMode('result');
              requestExplanation(style);
            }}
            onCopy={handleCopy}
            selectedStyle={style}
            onStyleChange={setStyle}
            interfaceScale={interfaceScale}
            customPersonas={settingsData?.customPersonas || []}
          />
        );

        return (
          <div className={`fixed inset-0 z-[2147483647] ${(isDragging || isResizing) ? 'pointer-events-auto cursor-grabbing' : 'pointer-events-none'}`}>
            <div style={{ position: 'absolute', left: pos.x, top: pos.y, pointerEvents: 'auto' }}>
              {content}
            </div>
          </div>
        );
      };

      ui = await createShadowRootUi(ctx, {
        name: 'learning-copilot-ui',
        position: 'inline',
        anchor: 'body',
        append: 'last',
        onMount: (container) => {
          container.style.position = 'fixed';
          container.style.inset = '0';
          container.style.pointerEvents = 'none';
          container.style.zIndex = '2147483647';
          const reactRoot = ReactDOM.createRoot(container);
          reactRoot.render(<Container />);
          isUiMounted = true;
          return reactRoot;
        },
        onRemove: (reactRoot) => {
          reactRoot?.unmount();
          isUiMounted = false;
        },
      });

      ui.mount();
    };

    document.addEventListener('mouseup', (event) => {
      const composedPath = event.composedPath();
      if (ui?.shadowHost && composedPath.includes(ui.shadowHost)) return;

      if (selectionTimer !== undefined) window.clearTimeout(selectionTimer);
      selectionTimer = window.setTimeout(() => {
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim() || '';

        if (selection && selectedText) {
          const rect = selection.getRangeAt(0).getBoundingClientRect();
          void mountUI(rect.left, rect.top - 60, selectedText);
        } else if (currentMode === 'action' && ui) {
          ui.remove();
          ui = null;
          isUiMounted = false;
          updateContainerState = null;
        }
      }, 10);
    });
  },
});
