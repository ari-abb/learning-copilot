export type InterfaceScale = 'compact' | 'balanced' | 'large';

export interface UiSize {
  width: number;
  height: number;
}

export const PANEL_MIN_WIDTH = 220;
export const PANEL_MIN_HEIGHT = 190;

const SCALE_DEFAULTS: Record<InterfaceScale, UiSize> = {
  compact: { width: 300, height: 270 },
  balanced: { width: 360, height: 320 },
  large: { width: 420, height: 380 },
};

const ACTION_BAR_SIZES: Record<InterfaceScale, UiSize> = {
  compact: { width: 214, height: 36 },
  balanced: { width: 238, height: 40 },
  large: { width: 286, height: 48 },
};

const SCALE_FONT_OFFSETS: Record<InterfaceScale, number> = {
  compact: -1,
  balanced: 0,
  large: 2,
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(Math.max(value, minimum), maximum);

export const normalizeInterfaceScale = (value: unknown): InterfaceScale =>
  value === 'compact' || value === 'large' ? value : 'balanced';

export const getActionBarSize = (scale: InterfaceScale): UiSize => ACTION_BAR_SIZES[scale];

export const getDefaultPanelSize = (
  viewportWidth: number,
  viewportHeight: number,
  scale: InterfaceScale,
  viewportMargin = 12,
): UiSize => {
  const preferred = SCALE_DEFAULTS[scale];
  return {
    width: Math.min(preferred.width, Math.max(PANEL_MIN_WIDTH, viewportWidth - viewportMargin * 2)),
    height: Math.min(preferred.height, Math.max(PANEL_MIN_HEIGHT, viewportHeight - viewportMargin * 2)),
  };
};

export const getPanelFontSize = (width: number, scale: InterfaceScale): number => {
  const widthProgress = clamp((width - PANEL_MIN_WIDTH) / 200, 0, 1);
  const responsiveBase = 12.5 + widthProgress * 1.5;
  const size = responsiveBase + SCALE_FONT_OFFSETS[scale];
  return Math.round(clamp(size, 12, 17) * 10) / 10;
};
