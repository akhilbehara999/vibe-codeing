import localforage from 'localforage';
import type { ScannedQR, CreatedQR, TapCard } from '../types';

const SCANNED_KEY = 'qrix-scanned-history';
const TAP_CARD_KEY = 'qrix-tap-card';
const CREATED_KEY = 'qrix-created-history';

export const getScannedHistory = async (): Promise<ScannedQR[]> => {
  const data = await localforage.getItem<ScannedQR[]>(SCANNED_KEY);
  return data || [];
};

export const saveScannedQR = async (qr: ScannedQR) => {
  const history = await getScannedHistory();
  await localforage.setItem(SCANNED_KEY, [qr, ...history]);
};

export const saveScannedHistory = async (history: ScannedQR[]) => {
  await localforage.setItem(SCANNED_KEY, history);
};

export const getCreatedHistory = async (): Promise<CreatedQR[]> => {
  const data = await localforage.getItem<CreatedQR[]>(CREATED_KEY);
  return data || [];
};

export const saveCreatedQR = async (qr: CreatedQR) => {
  const history = await getCreatedHistory();
  await localforage.setItem(CREATED_KEY, [qr, ...history]);
};

export const deleteScannedQR = async (id: string) => {
  const history = await getScannedHistory();
  await localforage.setItem(SCANNED_KEY, history.filter(item => item.id !== id));
};

export const updateScannedQR = async (id: string, updates: Partial<ScannedQR>) => {
  const history = await getScannedHistory();
  const updated = history.map(item => item.id === id ? { ...item, ...updates } : item);
  await localforage.setItem(SCANNED_KEY, updated);
};

export const deleteCreatedQR = async (id: string) => {
  const history = await getCreatedHistory();
  await localforage.setItem(CREATED_KEY, history.filter(item => item.id !== id));
};

export const clearAllHistory = async () => {
  await localforage.removeItem(SCANNED_KEY);
  await localforage.removeItem(CREATED_KEY);
};

export const getTapCard = async (): Promise<TapCard | null> => {
  return await localforage.getItem<TapCard>(TAP_CARD_KEY);
};

export const saveTapCard = async (card: TapCard): Promise<TapCard> => {
  await localforage.setItem(TAP_CARD_KEY, card);
  return card;
};

export const cleanupHistory = async (days: number) => {
  const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);

  const scanned = await getScannedHistory();
  const filteredScanned = scanned.filter(item => item.timestamp > cutoff);
  if (filteredScanned.length !== scanned.length) {
    await localforage.setItem(SCANNED_KEY, filteredScanned);
  }

  const created = await getCreatedHistory();
  const filteredCreated = created.filter(item => item.timestamp > cutoff);
  if (filteredCreated.length !== created.length) {
    await localforage.setItem(CREATED_KEY, filteredCreated);
  }
};
