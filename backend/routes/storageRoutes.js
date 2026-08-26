const express = require('express');
const Storage = require('../models/Storage');
const { protect, authorize } = require('../middleware/auth');

module.exports = function (io) {
  const router = express.Router();

  router.get('/', protect, async (req, res) => {
    const tanks = await Storage.find();
    res.json(tanks);
  });

  router.post('/', protect, authorize('admin', 'logistics'), async (req, res) => {
    try {
      const tank = await Storage.create(req.body);
      res.status(201).json(tank);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.patch('/:id', protect, authorize('admin', 'logistics'), async (req, res) => {
    try {
      const tank = await Storage.findByIdAndUpdate(req.params.id, req.body, { new: true });
      io.emit('storage-update', tank);
      res.json(tank);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
