// @vitest-environment node
import { describe, expect, test } from 'vitest';

import {
  ABS_OFFLINE_REQUIRES_PREMIUM,
  isAbsOfflineAllowed,
  isAbsOfflineInPlan,
} from '@/utils/access';

describe('isAbsOfflineInPlan', () => {
  test('any paid plan can download Audiobookshelf books for offline use', () => {
    expect(isAbsOfflineInPlan('plus', false)).toBe(true);
    expect(isAbsOfflineInPlan('pro', false)).toBe(true);
    // A storage-only buyer reports `purchase` without being entitled.
    expect(isAbsOfflineInPlan('purchase', false)).toBe(false);
  });

  test('free plan cannot', () => {
    expect(isAbsOfflineInPlan('free', false)).toBe(false);
  });
});

test("offline Audiobookshelf downloads works without a paid plan", () => {
  expect(ABS_OFFLINE_REQUIRES_PREMIUM).toBe(false);
  expect(isAbsOfflineAllowed('free', false)).toBe(true);
  expect(isAbsOfflineAllowed('purchase', false)).toBe(true);
});
