// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { Book } from '@/types/book';
import { useAbsOfflineDownload } from '@/app/library/hooks/useAbsOfflineDownload';

const queueAbsOfflineDownload = vi.hoisted(() => vi.fn(() => 'transfer-1'));
vi.mock('@/services/transferManager', () => ({
  transferManager: { queueAbsOfflineDownload },
}));

const book = { hash: 'h1', format: 'ABS', title: 'Alice' } as Book;

beforeEach(() => vi.clearAllMocks());

describe('useAbsOfflineDownload', () => {
  it('queues an offline download without a Readest account', () => {
    const { result } = renderHook(() => useAbsOfflineDownload());
    expect(result.current.offlinePremiumLabel).toBeUndefined();
    result.current.handleBookOfflineDownload(book);
    expect(queueAbsOfflineDownload).toHaveBeenCalledWith(book, 1);
  });

  it('queues every book in a bulk download without a Readest account', () => {
    const other = { ...book, hash: 'h2' };
    const { result } = renderHook(() => useAbsOfflineDownload());
    result.current.handleBooksOfflineDownload([book, other]);
    expect(queueAbsOfflineDownload.mock.calls).toEqual([[book, 1], [other, 1]]);
  });
});
