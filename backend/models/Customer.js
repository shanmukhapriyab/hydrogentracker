const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyName: { type: String, required: true },
    address: { type: String },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    },
    contactEmail: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
