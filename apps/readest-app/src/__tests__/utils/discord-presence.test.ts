// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { invoke } from '@tauri-apps/api/core';
import type { Book } from '@/types/book';
import type { AppService } from '@/types/system';
import { clearDiscordPresence, updateDiscordPresence } from '@/utils/discord';

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }));

const book = { hash: 'bookhash', title: 'The Book', author: 'The Author' } as Book;

describe('Discord Rich Presence', () => {
  beforeEach(() => vi.clearAllMocks());

  it('updates the desktop client without sending the cover to a storage service', async () => {
    const uploadFileToCloud = vi.fn();
    const appService = { isDesktopApp: true, uploadFileToCloud } as unknown as AppService;

    await updateDiscordPresence(book, 42, appService);

    expect(uploadFileToCloud).not.toHaveBeenCalled();
    expect(invoke).toHaveBeenCalledWith('update_book_presence', {
      presence: {
        bookHash: book.hash,
        title: book.title,
        author: book.author,
        coverUrl: null,
        sessionStart: 42,
      },
    });
  });

  it('clears presence through the desktop client', async () => {
    await clearDiscordPresence({ isDesktopApp: true } as AppService);
    expect(invoke).toHaveBeenCalledWith('clear_book_presence');
  });

  it('skips the desktop client on other platforms', async () => {
    await updateDiscordPresence(book, 42, { isDesktopApp: false } as AppService);
    await clearDiscordPresence({ isDesktopApp: false } as AppService);
    expect(invoke).not.toHaveBeenCalled();
  });
});
