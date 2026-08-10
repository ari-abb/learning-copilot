import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isCancelRequest,
  isExplainRequest,
  isProviderTestRequest,
  MAX_SELECTION_LENGTH,
} from '../utils/runtime-messages.ts';

test('accepts a valid explanation request', () => {
  assert.equal(isExplainRequest({ action: 'explain', text: 'What does this mean?', style: 'simple' }), true);
});

test('rejects empty, oversized, and malformed explanation requests', () => {
  assert.equal(isExplainRequest({ action: 'explain', text: '   ', style: 'simple' }), false);
  assert.equal(isExplainRequest({ action: 'explain', text: 'x'.repeat(MAX_SELECTION_LENGTH + 1), style: 'simple' }), false);
  assert.equal(isExplainRequest({ action: 'explain', text: 'hello', style: '' }), false);
  assert.equal(isExplainRequest({ action: 'explain', text: 42, style: 'simple' }), false);
});

test('recognizes cancellation without accepting unrelated messages', () => {
  assert.equal(isCancelRequest({ action: 'cancel' }), true);
  assert.equal(isCancelRequest({ action: 'explain' }), false);
});

test('provider tests require a supported provider', () => {
  assert.equal(isProviderTestRequest({ action: 'test-provider', settings: { provider: 'gemini' } }), true);
  assert.equal(isProviderTestRequest({ action: 'test-provider', settings: { provider: 'unknown' } }), false);
  assert.equal(isProviderTestRequest({ action: 'test-provider' }), false);
});
