// @vitest-environment node
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Book } from '@/types/book';
import type { SystemSettings } from '@/types/settings';

vi.mock('@/services/transferManager', () => ({
  transferManager: { queueUpload: vi.fn() },
}));

vi.mock('@/services/sync/cloudSyncProvider', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/sync/cloudSyncProvider')>();
  return {
    ...actual,
    isReadestCloudEnabled: vi.fn(actual.isReadestCloudEnabled),
    isReadestCloudStorageActive: vi.fn(actual.isReadestCloudStorageActive),
  };
});

import { transferManager } from '@/services/transferManager';
import { useSettingsStore } from '@/store/settingsStore';
import { queueOPDSBookUploads } from '@/services/opds/cloudUpload';
import {
  isReadestCloudEnabled,
  isReadestCloudStorageActive,
} from '@/services/sync/cloudSyncProvider';

const mockedQueueUpload = vi.mocked(transferManager.queueUpload);

const makeBook = (hash: string, overrides: Partial<Book> = {}): Book =>
  ({
    hash,
    format: 'EPUB',
    title: `Book ${hash}`,
    uploadedAt: null,
    downloadedAt: 1000,
    deletedAt: null,
    ...overrides,
  }) as Book;

const setSettings = (settings: Partial<SystemSettings>) => {
  useSettingsStore.setState({ settings: settings as SystemSettings });
};

beforeEach(() => {
  vi.useFakeTimers();
  setSettings({});
  vi.mocked(isReadestCloudEnabled).mockReset();
  vi.mocked(isReadestCloudStorageActive).mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('queueOPDSBookUploads', () => {
  test('queues an upload for a new book after the init delay', () => {
    vi.mocked(isReadestCloudEnabled).mockReturnValueOnce(true);
    vi.mocked(isReadestCloudStorageActive).mockReturnValueOnce(true);
    const book = makeBook('b1');
    queueOPDSBookUploads(true, useSettingsStore.getState().settings, [book]);

    expect(mockedQueueUpload).not.toHaveBeenCalled();
    vi.advanceTimersByTime(3000);
    expect(mockedQueueUpload).toHaveBeenCalledWith(book);
  });

  test('does NOT queue when the Manage Sync "Books" category is off', () => {
    vi.mocked(isReadestCloudEnabled).mockReturnValueOnce(true);
    vi.mocked(isReadestCloudStorageActive).mockReturnValueOnce(true);
    setSettings({ syncCategories: { book: false } });
    queueOPDSBookUploads(true, useSettingsStore.getState().settings, [makeBook('b1')]);

    vi.advanceTimersByTime(3000);
    expect(mockedQueueUpload).not.toHaveBeenCalled();
  });

  test('does NOT queue when logged out', () => {
    vi.mocked(isReadestCloudEnabled).mockReturnValueOnce(true);
    vi.mocked(isReadestCloudStorageActive).mockReturnValueOnce(true);
    queueOPDSBookUploads(false, useSettingsStore.getState().settings, [makeBook('b1')]);

    vi.advanceTimersByTime(3000);
    expect(mockedQueueUpload).not.toHaveBeenCalled();
  });

  test('does NOT queue even with a legacy Readest Cloud opt-in', () => {
    setSettings({ readestCloud: { enabled: true } });
    queueOPDSBookUploads(true, useSettingsStore.getState().settings, [makeBook('b1')]);

    vi.advanceTimersByTime(3000);
    expect(mockedQueueUpload).not.toHaveBeenCalled();
  });

  test('skips books that already have a cloud copy and dedupes by hash', () => {
    vi.mocked(isReadestCloudEnabled).mockReturnValueOnce(true);
    vi.mocked(isReadestCloudStorageActive).mockReturnValueOnce(true);
    const fresh = makeBook('fresh');
    const uploaded = makeBook('uploaded', { uploadedAt: 123 });
    queueOPDSBookUploads(true, useSettingsStore.getState().settings, [fresh, fresh, uploaded]);

    vi.advanceTimersByTime(3000);
    expect(mockedQueueUpload).toHaveBeenCalledTimes(1);
    expect(mockedQueueUpload).toHaveBeenCalledWith(fresh);
  });
});
