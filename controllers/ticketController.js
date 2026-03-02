const Ticket = require('../models/Ticket');
const Asset = require('../models/Asset');
const User = require('../models/User');
const { handleError } = require('../utils/errors');
const { notifyAssetDelivered, notifyAssetReturned } = require('../utils/email');

async function list(req, res) {
  try {
    const { status, userId } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (userId) filter.userId = userId;
    const tickets = await Ticket.find(filter)
      .populate('userId', 'name email')
      .populate('assetId')
      .populate('approvedBy', 'name')
      .populate('deliveredBy', 'name')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    handleError(err, res);
  }
}

async function create(req, res) {
  try {
    const { assetId, assetType, requestType } = req.body;
    if (!requestType || !['NEW', 'REPAIR', 'RETURN'].includes(requestType)) {
      return res.status(400).json({ error: 'Valid requestType required: NEW, REPAIR, or RETURN.' });
    }
    const payload = { userId: req.user.id, requestType };
    if (requestType === 'NEW') {
      if (!assetType) return res.status(400).json({ error: 'assetType required for NEW request.' });
      payload.assetType = assetType;
    } else {
      if (!assetId) return res.status(400).json({ error: 'assetId required for REPAIR/RETURN.' });
      const asset = await Asset.findById(assetId);
      if (!asset) return res.status(404).json({ error: 'Asset not found.' });
      if (String(asset.assignedTo) !== String(req.user.id)) {
        return res.status(403).json({ error: 'You can only request for assets assigned to you.' });
      }
      payload.assetId = assetId;
    }
    const ticket = await Ticket.create(payload);
    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'name email')
      .populate('assetId');
    res.status(201).json(populated);
  } catch (err) {
    handleError(err, res);
  }
}

async function approve(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    if (ticket.status !== 'PENDING') {
      return res.status(400).json({ error: 'Only PENDING tickets can be approved.' });
    }
    ticket.status = 'APPROVED';
    ticket.approvedBy = req.user.id;
    await ticket.save();
    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'name email')
      .populate('assetId');
    res.json(populated);
  } catch (err) {
    handleError(err, res);
  }
}

async function reject(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    if (ticket.status !== 'PENDING') {
      return res.status(400).json({ error: 'Only PENDING tickets can be rejected.' });
    }
    ticket.status = 'REJECTED';
    ticket.approvedBy = req.user.id;
    await ticket.save();
    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'name email')
      .populate('assetId');
    res.json(populated);
  } catch (err) {
    handleError(err, res);
  }
}

async function markDelivered(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('assetId');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    if (ticket.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Only APPROVED tickets can be marked delivered.' });
    }
    ticket.status = 'DELIVERED';
    ticket.deliveredBy = req.user.id;
    let asset = ticket.assetId;
    if (ticket.requestType === 'NEW' && ticket.assetType && !asset) {
      asset = await Asset.findOneAndUpdate(
        { assetType: ticket.assetType, status: 'available' },
        { status: 'assigned', assignedTo: ticket.userId._id },
        { new: true }
      );
      if (asset) ticket.assetId = asset._id;
    } else if (ticket.requestType === 'REPAIR' && asset) {
      await Asset.findByIdAndUpdate(asset._id, { status: 'assigned', assignedTo: ticket.userId._id });
    } else if (ticket.requestType === 'RETURN' && asset) {
      await Asset.findByIdAndUpdate(asset._id, { status: 'available', assignedTo: null });
    }
    await ticket.save();
    const assetName = asset?.assetName || ticket.assetType || 'Asset';
    if (ticket.requestType === 'RETURN') {
      await notifyAssetReturned(ticket.userId.email, ticket.userId.name, assetName);
    } else {
      await notifyAssetDelivered(ticket.userId.email, ticket.userId.name, assetName);
    }
    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'name email')
      .populate('assetId');
    res.json(populated);
  } catch (err) {
    handleError(err, res);
  }
}

async function confirm(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('assetId');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
    if (ticket.status !== 'DELIVERED') {
      return res.status(400).json({ error: 'Only DELIVERED tickets can be confirmed.' });
    }
    if (String(ticket.userId._id) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You can only confirm your own tickets.' });
    }
    ticket.status = 'CONFIRMED';
    await ticket.save();
    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'name email')
      .populate('assetId');
    res.json(populated);
  } catch (err) {
    handleError(err, res);
  }
}

module.exports = { list, create, approve, reject, markDelivered, confirm };
