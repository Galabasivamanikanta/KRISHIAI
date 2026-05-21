import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from '../config/db.js';
import Crop from '../models/Crop.js';
import Disease from '../models/Disease.js';
import Pesticide from '../models/Pesticide.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const locales = ['en', 'te', 'hi', 'mr', 'kn', 'ta', 'ml', 'bn', 'gu', 'pa', 'or'];

async function loadSeedData(filename) {
  const filePath = path.join(__dirname, filename);
  const fileContent = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(fileContent);
}

function ensureLocales(field) {
  return locales.reduce((acc, locale) => {
    acc[locale] = field?.[locale] ?? field?.en ?? '';
    return acc;
  }, {});
}

function normalizeCrop(crop) {
  return {
    ...crop,
    name: ensureLocales(crop.name),
    description: ensureLocales(crop.description),
    careGuide: ensureLocales(crop.careGuide)
  };
}

function normalizePesticide(pesticide) {
  return {
    ...pesticide,
    localName: ensureLocales({ en: pesticide.name, ...pesticide.localName }),
    safetyPrecautions: ensureLocales(pesticide.safetyPrecautions)
  };
}

function ensureRequiredData(crops, diseases, pesticides) {
  if (crops.length < 20) {
    throw new Error(`Expected at least 20 crops, found ${crops.length}`);
  }

  if (diseases.length < 100) {
    throw new Error(`Expected at least 100 diseases, found ${diseases.length}`);
  }

  if (pesticides.length < 60) {
    throw new Error(`Expected at least 60 pesticides, found ${pesticides.length}`);
  }
}

async function seed() {
  await connectDB();

  try {
    const cropData = (await loadSeedData('crops.json')).map(normalizeCrop);
    const diseaseData = await loadSeedData('diseases.json');
    const pesticideData = (await loadSeedData('pesticides.json')).map(normalizePesticide);

    ensureRequiredData(cropData, diseaseData, pesticideData);

    console.log('Clearing existing seed data...');
    await Promise.all([
      Crop.deleteMany({}),
      Disease.deleteMany({}),
      Pesticide.deleteMany({})
    ]);

    console.log('Seeding crops...');
    const insertedCrops = await Crop.insertMany(cropData);
    const cropMap = new Map(insertedCrops.map((crop) => [crop.name.get('en'), crop._id]));

    console.log('Seeding pesticides...');
    const insertedPesticides = await Pesticide.insertMany(pesticideData);
    const pesticideMap = new Map(insertedPesticides.map((pesticide) => [pesticide.name, pesticide._id]));

    console.log('Transforming diseases...');
    const diseaseInsertData = diseaseData.map((disease) => {
      const cropId = cropMap.get(disease.cropName);
      if (!cropId) {
        throw new Error(`Crop not found for disease: ${disease.cropName}`);
      }

      const recommendedPesticides = disease.recommendedPesticideNames.map((name) => {
        const pesticideId = pesticideMap.get(name);
        if (!pesticideId) {
          throw new Error(`Pesticide not found for disease ${disease.name.en}: ${name}`);
        }
        return pesticideId;
      });

      return {
        name: ensureLocales(disease.name),
        crop: cropId,
        type: disease.type,
        symptoms: ensureLocales(disease.symptoms),
        cause: ensureLocales(disease.cause),
        severity: disease.severity,
        images: disease.images || [],
        recommendedPesticides,
        organicRemedies: ensureLocales(disease.organicRemedies),
        preventionTips: ensureLocales(disease.preventionTips)
      };
    });

    console.log('Seeding diseases...');
    const insertedDiseases = await Disease.insertMany(diseaseInsertData);

    console.log('Linking crops and pesticides...');
    const cropDiseaseMap = new Map();
    const pesticideDiseaseMap = new Map();

    insertedDiseases.forEach((disease, index) => {
      const sourceDisease = diseaseData[index];
      const cropDiseaseIds = cropDiseaseMap.get(sourceDisease.cropName) || [];
      cropDiseaseIds.push(disease._id);
      cropDiseaseMap.set(sourceDisease.cropName, cropDiseaseIds);

      sourceDisease.recommendedPesticideNames.forEach((pesticideName) => {
        const pesticideDiseaseIds = pesticideDiseaseMap.get(pesticideName) || [];
        pesticideDiseaseIds.push(disease._id);
        pesticideDiseaseMap.set(pesticideName, pesticideDiseaseIds);
      });
    });

    await Promise.all(
      Array.from(cropDiseaseMap.entries()).map(([cropName, diseaseIds]) => (
        Crop.updateOne({ _id: cropMap.get(cropName) }, { $set: { commonDiseases: diseaseIds } })
      ))
    );

    await Promise.all(
      Array.from(pesticideDiseaseMap.entries()).map(([pesticideName, diseaseIds]) => (
        Pesticide.updateOne({ _id: pesticideMap.get(pesticideName) }, { $set: { targetDiseases: diseaseIds } })
      ))
    );

    console.log(`Seeded ${insertedCrops.length} crops, ${insertedDiseases.length} diseases, and ${insertedPesticides.length} pesticides.`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
