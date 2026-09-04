require('dotenv').config();
const mongoose = require('mongoose');
const XLSX = require('xlsx');

const Production = require('./models/Production');

const FILE_PATH =
  'C:/Users/shanm/Downloads/Hydrogen Production Projects Database - June 2026.xlsx';

function getEnergySource(row) {
  const renewable = String(
    row['If dedicated renewables, type of renewable'] || ''
  ).toLowerCase();

  const electricity = String(
    row['Type of electricity (for electrolysis projects)'] || ''
  ).toLowerCase();

  if (renewable.includes('solar')) return 'solar';
  if (renewable.includes('wind')) return 'wind';
  if (renewable.includes('hydro')) return 'hydro';

  if (electricity.includes('grid')) return 'grid';

  return 'other';
}

async function importProduction() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const workbook = XLSX.readFile(FILE_PATH);

    const sheet = workbook.Sheets['Hydrogen production projects'];

    if (!sheet) {
      throw new Error('Hydrogen production projects sheet not found');
    }

    const rows = XLSX.utils.sheet_to_json(sheet, {
      range: 1,
      defval: ''
    });

    console.log(`Found ${rows.length} production projects`);

    if (rows.length === 0) {
      throw new Error('No production data found');
    }

    // Find the actual capacity column automatically
    const columns = Object.keys(rows[0]);

    const capacityColumn = columns.find((column) =>
      column.replace(/\s+/g, ' ').toLowerCase().includes('capacity') &&
      column.toLowerCase().includes('kt h2/y')
    );

    console.log('Capacity column:', capacityColumn);

    if (!capacityColumn) {
      throw new Error('Capacity (kt H2/y) column not found');
    }

    console.log('First project:', rows[0]['Project name']);
    console.log('First reference:', rows[0]['Reference']);
    console.log('First capacity:', rows[0][capacityColumn]);

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      if (!row['Reference'] || !row['Project name']) {
        skipped++;
        continue;
      }

      const capacityKt = Number(row[capacityColumn]);

      if (!Number.isFinite(capacityKt) || capacityKt <= 0) {
        skipped++;
        continue;
      }

      const quantityKg = capacityKt * 1000000;

      const productionData = {
        plantId: `IEA-${row['Reference']}`,

        batchId: `IEA-PROD-${row['Reference']}`,

        quantityKg: quantityKg,

        // IEA does not provide purity
        purity: 99.9,

        energySource: getEnergySource(row),

        // IEA does not provide production cost
        costPerKg: 0
      };

      await Production.findOneAndUpdate(
        { batchId: productionData.batchId },
        productionData,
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

importProduction();