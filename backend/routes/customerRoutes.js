const express = require('express');
const Customer = require('../models/Customer');
const { protect, authorize } = require('../middleware/auth');

module.exports = function () {
  const router = express.Router();

  router.get('/', protect, async (req, res) => {
    const customers = await Customer.find();
    res.json(customers);
  });

  router.post('/', protect, authorize('admin', 'logistics'), async (req, res) => {
    try {
      const customer = await Customer.create(req.body);
      res.status(201).json(customer);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
