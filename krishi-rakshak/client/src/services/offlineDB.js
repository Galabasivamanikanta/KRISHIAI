import Dexie from 'dexie';
import { createPrediction, getSyncAll } from './api.js';

export const db = new Dexie('krishi-rakshak-offline');

db.version(1).stores({
  crops: 'id, _id, name_en, name_te',
  diseases: 'id, _id, crop_id, type',
  pesticides: 'id, _id, type',
  predictions: '++id, timestamp, isOffline, synced',
});

// v2: synced stored as 0|1 (boolean is not a valid IndexedDB key)
db.version(2)
  .stores({
    crops: 'id, _id, name_en, name_te',
    diseases: 'id, _id, crop_id, type',
    pesticides: 'id, _id, type',
    predictions: '++id, timestamp, synced',
  })
  .upgrade(async (tx) => {
    // Reset corrupted IndexedDB rows (invalid keys from v1)
    await Promise.all([
      tx.table('predictions').clear(),
      tx.table('diseases').clear(),
      tx.table('crops').clear(),
      tx.table('pesticides').clear(),
    ]);
    localStorage.removeItem(LAST_SYNC_KEY);
  });

const LAST_SYNC_KEY = 'krishi_last_sync';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function toPlain(field) {
  if (!field) return {};
  if (field instanceof Map) return Object.fromEntries(field);
  return typeof field === 'object' ? field : { en: String(field) };
}

/** IndexedDB keys must be string | number | Date — never boolean/object/undefined */
function toKey(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    if (value._id != null) return String(value._id);
    if (value.id != null) return String(value.id);
  }
  return null;
}

function flattenCrop(crop) {
  const id = toKey(crop._id ?? crop.id);
  if (!id) return null;

  const name = toPlain(crop.name);
  return {
    ...crop,
    id,
    _id: id,
    name,
    description: toPlain(crop.description),
    careGuide: toPlain(crop.careGuide),
    name_en: name.en || 'crop',
    name_te: name.te || '',
    syncedAt: new Date().toISOString(),
  };
}

function flattenDisease(disease) {
  const id = toKey(disease._id ?? disease.id);
  if (!id) return null;

  const cropId = toKey(disease.crop) ?? toKey(disease.crop_id) ?? '';

  return {
    ...disease,
    id,
    _id: id,
    name: toPlain(disease.name),
    symptoms: toPlain(disease.symptoms),
    cause: toPlain(disease.cause),
    crop_id: cropId,
    syncedAt: new Date().toISOString(),
  };
}

function flattenPesticide(pesticide) {
  const id = toKey(pesticide._id ?? pesticide.id);
  if (!id) return null;

  return {
    ...pesticide,
    id,
    _id: id,
    syncedAt: new Date().toISOString(),
  };
}

export function isSyncStale() {
  const lastSync = Number(localStorage.getItem(LAST_SYNC_KEY) || 0);
  return !lastSync || Date.now() - lastSync > SEVEN_DAYS;
}

async function loadFallbackSync() {
  const response = await fetch('/fallback-sync.json');
  if (!response.ok) throw new Error('Fallback sync unavailable');
  return response.json();
}

async function storeSyncPayload(data) {
  const crops = (data.crops || []).map(flattenCrop).filter(Boolean);
  const diseases = (data.diseases || []).map(flattenDisease).filter(Boolean);
  const pesticides = (data.pesticides || []).map(flattenPesticide).filter(Boolean);

  await db.transaction('rw', db.crops, db.diseases, db.pesticides, async () => {
    await db.crops.bulkPut(crops);
    await db.diseases.bulkPut(diseases);
    await db.pesticides.bulkPut(pesticides);
  });
  localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));
}

export async function syncAllData({ force = false } = {}) {
  const existing = await db.crops.count();

  if (!force && !isSyncStale() && existing > 0) {
    return {
      skipped: true,
      crops: existing,
      diseases: await db.diseases.count(),
      pesticides: await db.pesticides.count(),
    };
  }

  try {
    const data = await getSyncAll();
    await storeSyncPayload(data);
    return {
      skipped: false,
      crops: data.crops.length,
      diseases: data.diseases.length,
      pesticides: data.pesticides.length,
      source: 'server',
    };
  } catch (error) {
    console.warn('Server sync failed, using bundled fallback:', error.message);

    if (existing > 0) {
      return {
        skipped: true,
        crops: existing,
        diseases: await db.diseases.count(),
        pesticides: await db.pesticides.count(),
        source: 'cache',
        offline: true,
      };
    }

    const fallback = await loadFallbackSync();
    await storeSyncPayload(fallback);
    return {
      skipped: false,
      crops: fallback.crops.length,
      diseases: fallback.diseases.length,
      pesticides: fallback.pesticides.length,
      source: 'fallback',
      offline: true,
    };
  }
}

export async function getOfflineCrops() {
  return db.crops.toArray().then((rows) =>
    rows.sort((a, b) => (a.name_en || '').localeCompare(b.name_en || ''))
  );
}

export async function getOfflineDiseasesByCrop(cropId) {
  const key = toKey(cropId);
  if (!key) return [];

  try {
    return await db.diseases.where('crop_id').equals(key).toArray();
  } catch {
    const all = await db.diseases.toArray();
    return all.filter((d) => d.crop_id === key);
  }
}

export async function getOfflinePesticides() {
  return db.pesticides.toArray();
}

export async function saveOfflinePrediction(prediction) {
  return db.predictions.add({
    ...prediction,
    timestamp: prediction.timestamp || new Date().toISOString(),
    isOffline: prediction.isOffline ? 1 : 0,
    synced: prediction.synced ? 1 : 0,
  });
}

export async function getOfflinePredictions() {
  const rows = await db.predictions.toArray();
  return rows
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))
    .map((row) => ({
      ...row,
      isOffline: Boolean(row.isOffline),
      synced: Boolean(row.synced),
    }));
}

export async function syncQueuedPredictions() {
  const all = await db.predictions.toArray();
  const queued = all.filter((p) => !p.synced && p.serverPayload);

  let synced = 0;

  for (const prediction of queued) {
    const key = prediction?.id;
    if (typeof key !== 'number' || !Number.isFinite(key)) continue;
    if (!prediction.serverPayload) continue;

    try {
      await createPrediction(prediction.serverPayload);
      await db.predictions.update(key, {
        synced: 1,
        isOffline: 0,
        syncedAt: new Date().toISOString(),
      });
      synced += 1;
    } catch (error) {
      console.warn('Failed to sync prediction', key, error.message);
    }
  }

  return synced;
}
