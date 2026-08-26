const express = require('express');
const Delivery = require('../models/Delivery');
const { protect } = require('../middleware/auth');
const { forecastDemand } = require('../utils/forecast');

module.exports = function () {
  const router = express.Router();

  // GET /api/forecast          -> overall demand forecast
  // GET /api/forecast?customerId=... -> per-customer forecast
  router.get('/', protect, async (req, res) => {
    try {
      const filter = {};
      if (req.query.customerId) filter.customerId = req.query.customerId;

      const deliveries = await Delivery.find(filter).sort({ deliveredAt: 1 });
      const daysAhead = Number(req.query.daysAhead) || 7;

      const result = forecastDemand(deliveries, daysAhead);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
