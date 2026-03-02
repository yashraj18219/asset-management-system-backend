const mongoose = require('mongoose');

const ASSET_TYPES = ['monitor', 'laptop', 'printer', 'phone'];
const ASSET_STATUS = ['available', 'assigned', 'under-repair'];

const assetSchema = new mongoose.Schema({
  assetName: { type: String, required: true, trim: true },
  assetType: { type: String, enum: ASSET_TYPES, required: true },
  serialNumber: { type: String, required: true, unique: true, trim: true },
  warrantyDate: { type: Date, required: true },
  status: { type: String, enum: ASSET_STATUS, default: 'available' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

assetSchema.virtual('isWarrantyExpired').get(function () {
  return this.warrantyDate && new Date(this.warrantyDate) < new Date();
});

assetSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Asset', assetSchema);
