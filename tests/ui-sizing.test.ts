import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getActionBarSize,
  getDefaultPanelSize,
  getPanelFontSize,
  normalizeInterfaceScale,
  PANEL_MIN_HEIGHT,
  PANEL_MIN_WIDTH,
} from '../utils/ui-sizing.ts';

test('allows a narrow panel without exceeding a small viewport', () => {
  assert.deepEqual(getDefaultPanelSize(244, 214, 'balanced'), {
    width: PANEL_MIN_WIDTH,
    height: PANEL_MIN_HEIGHT,
  });
});

test('shrinks result text as the panel narrows', () => {
  const narrow = getPanelFontSize(PANEL_MIN_WIDTH, 'balanced');
  const defaultWidth = getPanelFontSize(360, 'balanced');
  const wide = getPanelFontSize(420, 'balanced');

  assert.ok(narrow < defaultWidth);
  assert.ok(defaultWidth < wide);
  assert.ok(narrow >= 12);
});

test('preserves compact and large accessibility preferences', () => {
  assert.ok(getPanelFontSize(360, 'compact') < getPanelFontSize(360, 'balanced'));
  assert.ok(getPanelFontSize(360, 'large') > getPanelFontSize(360, 'balanced'));
  assert.ok(getActionBarSize('compact').width < getActionBarSize('large').width);
});

test('falls back to balanced sizing for old or invalid stored settings', () => {
  assert.equal(normalizeInterfaceScale(undefined), 'balanced');
  assert.equal(normalizeInterfaceScale('oversized'), 'balanced');
});
