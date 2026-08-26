const express = require('express');
const Delivery = require('../models/Delivery');
const { protect } = require('../middleware/auth');

module.exports = function () {
  const router = express.Router();

  router.get('/', protect, async (req, res) => {
    const filter = {};
    if (req.query.customerId) filter.customerId = req.query.customerId;
    const deliveries = await Delivery.find(filter)
      .sort({ deliveredAt: -1 })
      .populate('shipmentId')
      .populate('customerId');
    res.json(deliveries);
  });

  return router;
};
