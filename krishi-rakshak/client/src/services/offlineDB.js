import Dexie from 'dexie';
import { createPrediction, getSyncAll } from './api.js';

export const db = new Dexie('krishi-rakshak-offline');

db.version(1).stores({
  crops: 'id, _id, name_en, name_te',
  diseases: 'id, _id, crop_id, type',
  pesticides: 'id, _id, type',
  predictions: '++id, timestamp, isOffline, synced'
});

const LAST_SYNC_KEY = 'krishi_last_sync';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function flattenCrop(crop) {
  return {
    ...crop,
    id: crop._id,
    name_en: crop.name?.en || '',
    name_te: crop.name?.te || '',
    syncedAt: new Date().toISOString()
  };
}

function flattenDisease(disease) {
  return {
    ...disease,
    id: disease._id,
    crop_id: disease.crop?._id || disease.crop || '',
    syncedAt: new Date().toISOString()
  };
}

function flattenPesticide(pesticide) {
  return {
    ...pesticide,
    id: pesticide._id,
    syncedAt: new Date().toISOString()
  };
}

export function isSyncStale() {
  const lastSync = Number(localStorage.getItem(LAST_SYNC_KEY) || 0);
  return !lastSync || Date.now() - lastSync > SEVEN_DAYS;
}

export async function syncAllData({ force = false } = {}) {
  if (!force && !isSyncStale()) {
    return {
      skipped: true,
      crops: await db.crops.count(),
      diseases: await db.diseases.count(),
      pesticides: await db.pesticides.count()
    };
  }

  const data = await getSyncAll();

  await db.transaction('rw', db.crops, db.diseases, db.pesticides, async () => {
    await db.crops.bulkPut(data.crops.map(flattenCrop));
    await db.diseases.bulkPut(data.diseases.map(flattenDisease));
    await db.pesticides.bulkPut(data.pesticides.map(flattenPesticide));
  });

  localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));

  return {
    skipped: false,
    crops: data.crops.length,
    diseases: data.diseases.length,
    pesticides: data.pesticides.length
  };
}


export async function getOfflineCrops() {
  return db.crops.orderBy('name_en').toArray();
}

export async function getOfflineDiseasesByCrop(cropId) {
  return db.diseases.where('crop_id').equals(cropId).toArray();
}

export async function getOfflinePesticides() {
  return db.pesticides.toArray();
}

export async function saveOfflinePrediction(prediction) {
  return db.predictions.add({
    ...prediction,
    timestamp: prediction.timestamp || new Date().toISOString(),
    isOffline: Boolean(prediction.isOffline),
    synced: Boolean(prediction.synced)
  });
}

export async function getOfflinePredictions() {
  return db.predictions.orderBy('timestamp').reverse().toArray();
}

export async function syncQueuedPredictions() {
  const queued = await db.predictions
    .where('synced')
    .equals(false)
    .filter((prediction) => Boolean(prediction.serverPayload))
    .toArray();


  let synced = 0;

  for (const prediction of queued) {
    await createPrediction(prediction.serverPayload);
    await db.predictions.update(prediction.id, {
      synced: true,
      isOffline: false,
      syncedAt: new Date().toISOString()
    });
    synced += 1;
  }

  return synced;
}
