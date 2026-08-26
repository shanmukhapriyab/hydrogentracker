const mongoose = require('mongoose');

const productionSchema = new mongoose.Schema(
  {
    plantId: { type: String, required: true },
    batchId: { type: String, required: true, unique: true },
    quantityKg: { type: Number, required: true, min: 0 },
    purity: { type: Number, required: true, min: 0, max: 100 },
    energySource: {
      type: String,
      enum: ['solar', 'wind', 'grid', 'hydro', 'other'],
      default: 'grid'
    },
    costPerKg: { type: Number, default: 0 },
    storageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Storage' },
    loggedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Production', productionSchema);
