import { getScannedHistory, saveScannedHistory } from './storage';
import { categorizeQR } from './categorization';

export async function migrateToCollections() {
  const history = await getScannedHistory();
  const migrated = history.map(item => {
    if (!item.collection) {
      return {
        ...item,
        collection: categorizeQR(item),
        isFavorite: item.isFavorite ?? false,
        accessCount: item.accessCount ?? 0,
        lastAccessed: item.lastAccessed ?? item.timestamp
      };
    }
    return item;
  });

  await saveScannedHistory(migrated);
  console.log('Migrated', migrated.length, 'items to collections');
}
