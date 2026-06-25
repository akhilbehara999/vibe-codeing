import localforage from 'localforage';
import type { AppSettings } from '../types';

const SETTINGS_KEY = 'qrix_settings';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  downloads: {
    defaultFormat: 'png',
    defaultSize: 'medium',
  },
  history: {
    autoSave: true,
    maxItems: 100,
    autoDeleteDays: null,
  },
  version: '1.0.0',
};

export const getSettings = async (): Promise<AppSettings> => {
  const settings = await localforage.getItem<AppSettings>(SETTINGS_KEY);
  return settings || DEFAULT_SETTINGS;
};

export const saveSettings = async (settings: Partial<AppSettings>): Promise<AppSettings> => {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await localforage.setItem(SETTINGS_KEY, updated);
  return updated;
};
