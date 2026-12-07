// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import SettingsMenu from '@/app/library/components/SettingsMenu';

vi.mock('@/hooks/useTranslation', () => ({ useTranslation: () => (key: string) => key }));
vi.mock('@/hooks/useCloudSyncStatus', () => ({
  useCloudSyncStatus: () => ({
    label: 'Sync Now',
    providers: [{ kind: 'webdav', name: 'WebDAV' }],
    syncing: false,
    failed: false,
  }),
}));
vi.mock('@/hooks/useTransferQueue', () => ({
  useTransferQueue: () => ({
    stats: { active: 0, pending: 0, failed: 0 },
    hasActiveTransfers: false,
    setIsTransferQueueOpen: vi.fn(),
  }),
}));
vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ envConfig: {}, appService: { hasWindow: false } }),
}));
vi.mock('@/store/themeStore', () => ({
  useThemeStore: () => ({ themeMode: 'light', setThemeMode: vi.fn() }),
}));
vi.mock('@/store/libraryStore', () => ({
  useLibraryStore: () => ({ isSyncing: false, setLibrary: vi.fn() }),
}));
vi.mock('@/store/settingsStore', () => ({
  useSettingsStore: () => ({
    settings: { cloudSyncProvider: 'google-drive', pinCodeEnabled: false },
    setSettingsDialogOpen: vi.fn(),
  }),
}));
vi.mock('@/store/appLockStore', () => ({
  useAppLockStore: () => ({ openDialog: vi.fn() }),
}));
vi.mock('@/services/environment', () => ({
  isTauriAppPlatform: () => false,
  isWebAppPlatform: () => true,
}));
vi.mock('@/services/biometric', () => ({
  getBiometricStatus: vi.fn(),
  getBiometryLabelKey: vi.fn(),
  isBiometricSupported: () => false,
}));
vi.mock('@/utils/window', () => ({
  canToggleFullScreen: () => false,
  tauriHandleSetAlwaysOnTop: vi.fn(),
  toggleFullScreen: vi.fn(),
}));
vi.mock('@/utils/permission', () => ({ requestStoragePermission: vi.fn() }));
vi.mock('@/utils/bridge', () => ({ selectDirectory: vi.fn() }));
vi.mock('@/utils/ambientLight', () => ({ nextThemeMode: () => 'dark' }));
vi.mock('@/helpers/settings', () => ({ saveSysSettings: vi.fn() }));
vi.mock('@/components/stats/ReadingStatsDialog', () => ({
  setReadingStatsDialogVisible: vi.fn(),
}));
vi.mock('@/components/vocabulary/VocabularyDialog', () => ({
  setVocabularyDialogVisible: vi.fn(),
}));
vi.mock('@/app/library/components/BackupWindow', () => ({ setBackupDialogVisible: vi.fn() }));
vi.mock('@/app/library/components/CacheManagerWindow', () => ({
  setCacheManagerDialogVisible: vi.fn(),
}));
vi.mock('@/app/library/components/MigrateDataWindow', () => ({
  setMigrateDataDirDialogVisible: vi.fn(),
}));
vi.mock('@/components/AboutWindow', () => ({ setAboutDialogVisible: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('shows library settings without Readest account actions', () => {
  render(<SettingsMenu onPullLibrary={vi.fn()} />);

  expect(screen.getByText('Settings')).toBeTruthy();
  expect(screen.getByText('Advanced Settings')).toBeTruthy();
  expect(
    screen.queryByText(/^(Account|Sign In|Sign Out|Logged in|Upgrade to Readest Premium)$/),
  ).toBeNull();
});

it('runs manual sync for an independently configured provider', () => {
  const onPullLibrary = vi.fn();
  const setIsDropdownOpen = vi.fn();
  render(<SettingsMenu onPullLibrary={onPullLibrary} setIsDropdownOpen={setIsDropdownOpen} />);

  fireEvent.click(screen.getByText('Sync Now'));
  expect(onPullLibrary).toHaveBeenCalledWith(true, true);
  expect(setIsDropdownOpen).toHaveBeenCalledWith(false);
});
