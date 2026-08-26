const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema(
  {
    shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    quantityOrderedKg: { type: Number, required: true },
    quantityDeliveredKg: { type: Number, required: true },
    deliveredAt: { type: Date, default: Date.now },
    proofOfDelivery: { type: String } // e.g. signature name or reference code
  },
  { timestamps: true }
);

module.exports = mongoose.model('Delivery', deliverySchema);
