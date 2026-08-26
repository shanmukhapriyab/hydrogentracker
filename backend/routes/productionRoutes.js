const express = require('express');
const Production = require('../models/Production');
const Storage = require('../models/Storage');
const { protect, authorize } = require('../middleware/auth');

module.exports = function (io) {
  const router = express.Router();

  // GET all production entries (any logged-in user can view)
  router.get('/', protect, async (req, res) => {
    const entries = await Production.find().sort({ createdAt: -1 }).populate('storageId');
    res.json(entries);
  });

  // POST a new production entry (producer or admin only)
  router.post('/', protect, authorize('producer', 'admin'), async (req, res) => {
    try {
      const { plantId, batchId, quantityKg, purity, energySource, costPerKg, storageId } = req.body;

      if (!plantId || !batchId || !quantityKg || quantityKg <= 0) {
        return res.status(400).json({ error: 'plantId, batchId and a positive quantityKg are required' });
      }

      const entry = await Production.create({
        plantId,
        batchId,
        quantityKg,
        purity,
        energySource,
        costPerKg,
        storageId,
        loggedBy: req.user.id
      });

      // side effect: push the produced hydrogen into the linked storage tank
      if (storageId) {
        const tank = await Storage.findById(storageId);
        if (tank) {
          tank.currentLevelKg = Math.min(tank.capacityKg, tank.currentLevelKg + quantityKg);
          await tank.save();
          io.emit('storage-update', tank);
        }
      }

      io.emit('production-update', entry);
      res.status(201).json(entry);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
