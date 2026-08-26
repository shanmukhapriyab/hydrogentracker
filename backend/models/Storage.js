const mongoose = require('mongoose');

const storageSchema = new mongoose.Schema(
  {
    facilityName: { type: String, required: true },
    tankId: { type: String, required: true, unique: true },
    capacityKg: { type: Number, required: true },
    currentLevelKg: { type: Number, default: 0 },
    pressureBar: { type: Number, default: 0 },
    temperatureC: { type: Number, default: 20 },
    safetyThresholdPct: { type: Number, default: 90 }, // alert above this fill %
    location: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  { timestamps: true }
);

storageSchema.virtual('fillPercent').get(function () {
  return this.capacityKg ? (this.currentLevelKg / this.capacityKg) * 100 : 0;
});

storageSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Storage', storageSchema);
