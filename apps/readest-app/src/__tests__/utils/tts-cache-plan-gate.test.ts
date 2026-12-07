// @vitest-environment node
import { describe, expect, test } from 'vitest';

import { TTS_CACHE_REQUIRES_PREMIUM, isTTSCacheAllowed, isTTSCacheInPlan } from '@/utils/access';

describe('isTTSCacheInPlan', () => {
  test('any paid plan can use the offline TTS audio cache', () => {
    expect(isTTSCacheInPlan('plus', false)).toBe(true);
    expect(isTTSCacheInPlan('pro', false)).toBe(true);
    // A storage-only buyer reports `purchase` without being entitled.
    expect(isTTSCacheInPlan('purchase', false)).toBe(false);
  });

  test('free plan cannot', () => {
    expect(isTTSCacheInPlan('free', false)).toBe(false);
  });
});

test("downloading TTS audio for offline playback works without a paid plan", () => {
  expect(TTS_CACHE_REQUIRES_PREMIUM).toBe(false);
  expect(isTTSCacheAllowed('free', false)).toBe(true);
  expect(isTTSCacheAllowed('purchase', false)).toBe(true);
});
