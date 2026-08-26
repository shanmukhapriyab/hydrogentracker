const express = require('express');
const Shipment = require('../models/Shipment');
const Storage = require('../models/Storage');
const { protect, authorize } = require('../middleware/auth');
const { startSimulation, stopSimulation } = require('../utils/gpsSimulator');

module.exports = function (io) {
  const router = express.Router();

  router.get('/', protect, async (req, res) => {
    const filter = {};
    if (req.query.customerId) filter.customerId = req.query.customerId;
    const shipments = await Shipment.find(filter)
      .sort({ createdAt: -1 })
      .populate('storageId')
      .populate('customerId');
    res.json(shipments);
  });

  // Create + dispatch a shipment (logistics/admin only)
  router.post('/', protect, authorize('logistics', 'admin'), async (req, res) => {
    try {
      const { storageId, customerId, vehicleId, driverName, quantityKg, route, estimatedArrival } = req.body;

      const tank = await Storage.findById(storageId);
      if (!tank) return res.status(404).json({ error: 'Storage tank not found' });
      if (tank.currentLevelKg < quantityKg) {
        return res.status(400).json({ error: 'Not enough hydrogen in storage for this shipment' });
      }

      // decrement storage immediately on dispatch
      tank.currentLevelKg -= quantityKg;
      await tank.save();
      io.emit('storage-update', tank);

      const shipmentCode = `SHP-${Date.now().toString(36).toUpperCase()}`;

      const shipment = await Shipment.create({
        shipmentCode,
        storageId,
        customerId,
        vehicleId,
        driverName,
        quantityKg,
        route: route && route.length ? route : [],
        currentLocation: route && route.length ? route[0] : undefined,
        currentWaypointIndex: 0,
        status: 'dispatched',
        dispatchedAt: new Date(),
        estimatedArrival
      });

      io.emit('shipment-created', shipment);

      // kick off the simulated GPS movement automatically
      if (shipment.route.length > 1) {
        startSimulation(shipment._id, io);
      }

      res.status(201).json(shipment);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Manually start/stop simulation (useful for demos)
  router.post('/:id/simulate/start', protect, authorize('logistics', 'admin'), async (req, res) => {
    startSimulation(req.params.id, io);
    res.json({ message: 'Simulation started' });
  });

  router.post('/:id/simulate/stop', protect, authorize('logistics', 'admin'), async (req, res) => {
    stopSimulation(req.params.id);
    res.json({ message: 'Simulation stopped' });
  });

  // Manual status/location update (e.g. driver app or manual override)
  router.patch('/:id', protect, authorize('logistics', 'admin'), async (req, res) => {
    try {
      const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
      io.emit('shipment-update', shipment);
      res.json(shipment);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
