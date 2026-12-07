// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ envConfig: {}, appService: { isDesktopApp: true, isMacOSApp: true } }),
}));
vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (s: string, o?: Record<string, unknown>) =>
    s.replace(/\{\{(\w+)\}\}/g, (_m, k) => String(o?.[k] ?? '')),
}));
vi.mock('@/store/settingsStore', () => ({
  useSettingsStore: () => ({
    settings: {},
    requestedSubPage: null,
    setRequestedSubPage: vi.fn(),
  }),
}));
vi.mock('@/services/sync/dataFlow/connectors', () => ({ getFlowConnectors: () => [] }));
vi.mock('@/services/environment', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/environment')>()),
  isTauriAppPlatform: () => true,
  isWebAppPlatform: () => false,
}));
vi.mock('@/app/opds/components/CatalogManager', () => ({ CatalogManager: () => null }));

import IntegrationsPanel from '@/components/settings/IntegrationsPanel';

vi.mock('@/components/settings/integrations/GoogleDriveForm', () => ({ default: () => null }));
vi.mock('@/components/settings/integrations/WebDAVForm', () => ({ default: () => null }));
vi.mock('@/components/settings/integrations/S3Form', () => ({ default: () => null }));
vi.mock('@/components/settings/integrations/OneDriveForm', () => ({ default: () => null }));
vi.mock('@/components/settings/integrations/ICloudForm', () => ({ default: () => null }));

afterEach(cleanup);

describe('IntegrationsPanel cloud-sync settings', () => {
  it.each([
    ['Google Drive', 'Google Drive'],
    ['WebDAV', 'WebDAV'],
    ['S3 Storage', 'S3-Compatible Storage'],
    ['OneDrive', 'OneDrive'],
    ['iCloud', 'iCloud'],
  ])('opens %s settings without a Readest account', (title, heading) => {
    render(<IntegrationsPanel />);
    fireEvent.click(screen.getByRole('button', { name: title }));
    expect(screen.getByText(heading)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Integrations' })).toBeTruthy();
  });

  it('omits Readest-hosted services and subscription labels', () => {
    render(<IntegrationsPanel />);

    expect(screen.queryByText('Readest Cloud')).toBeNull();
    expect(screen.queryByText('Send to Readest')).toBeNull();
    expect(screen.queryByText('Premium')).toBeNull();
  });
});
