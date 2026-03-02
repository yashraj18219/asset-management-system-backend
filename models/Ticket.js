const mongoose = require('mongoose');

const REQUEST_TYPES = ['NEW', 'REPAIR', 'RETURN'];
const TICKET_STATUS = ['PENDING', 'APPROVED', 'DELIVERED', 'CONFIRMED', 'REJECTED'];

const ticketSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', default: null },
  assetType: { type: String, enum: ['monitor', 'laptop', 'printer', 'phone'], default: null },
  requestType: { type: String, enum: REQUEST_TYPES, required: true },
  status: { type: String, enum: TICKET_STATUS, default: 'PENDING' },

  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  deliveredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  approvedAt: { type: Date, default: null },
  deliveredAt: { type: Date, default: null },
  confirmedAt: { type: Date, default: null }

}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
