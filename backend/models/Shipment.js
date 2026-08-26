const mongoose = require('mongoose');

const waypointSchema = new mongoose.Schema(
  {
    lat: Number,
    lng: Number
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    shipmentCode: { type: String, required: true, unique: true },
    storageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Storage', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    vehicleId: { type: String, required: true },
    driverName: { type: String },
    quantityKg: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'dispatched', 'in-transit', 'delivered', 'delayed', 'cancelled'],
      default: 'pending'
    },
    route: [waypointSchema], // ordered waypoints from storage to customer
    currentWaypointIndex: { type: Number, default: 0 },
    currentLocation: {
      lat: Number,
      lng: Number
    },
    dispatchedAt: { type: Date },
    estimatedArrival: { type: Date },
    deliveredAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
