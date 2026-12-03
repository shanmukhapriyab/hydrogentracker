require('dotenv').config();
const mongoose = require('mongoose');
const XLSX = require('xlsx');

const Storage = require('./models/Storage');

const FILE_PATH =
  'C:/Users/shanm/Downloads/Hydrogen Infrastracture Projects Database - June 2026.xlsx';

async function importStorage() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Open Excel file
    const workbook = XLSX.readFile(FILE_PATH);

    // Select storage sheet
    const sheet = workbook.Sheets['UNDERGROUND H2 STORAGE'];

    if (!sheet) {
      throw new Error('UNDERGROUND H2 STORAGE sheet not found');
    }

    // Convert Excel rows to JavaScript objects
    const rows = XLSX.utils.sheet_to_json(sheet);

    console.log(`Found ${rows.length} rows`);

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {

      // Skip rows without required information
      if (!row.Ref || !row['Project name']) {
        skipped++;
        continue;
      }

      // IEA storage capacity is in kt H2/year
      const capacityKt =
        Number(row['Storage capacity (kt H2/y)']) || 0;

      // Convert kt → kg
      const capacityKg = capacityKt * 1000000;

      const storageData = {
        facilityName: String(row['Project name']).trim(),

        // Make tank ID unique
        tankId: `IEA-${row.Ref}`,

        capacityKg: capacityKg,

        // IEA does not provide current inventory
        currentLevelKg: 0,

        // Use IEA pressure if available
        pressureBar: Number(row.Pressure_bar) || 0,

        // Not provided by IEA
        temperatureC: 20,

        // Your application's default
        safetyThresholdPct: 90
      };

      // Insert or update
      await Storage.findOneAndUpdate(
        { tankId: storageData.tankId },
        storageData,
        {
          upsert: true,
          new: true
        }
      );

      imported++;
    }

    console.log('-----------------------------');
    console.log(`Imported/updated: ${imported}`);
    console.log(`Skipped: ${skipped}`);
    console.log('-----------------------------');

    await mongoose.connection.close();

    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Import failed:', error);
    process.exit(1);
  }
}

importStorage();