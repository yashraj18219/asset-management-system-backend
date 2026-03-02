const Asset = require('../models/Asset');
const { handleError } = require('../utils/errors');

async function list(req, res) {
  try {
    const { assetType, status } = req.query;
    const filter = {};
    if (assetType) filter.assetType = assetType;
    if (status) filter.status = status;
    const assets = await Asset.find(filter)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(assets);
  } catch (err) {
    handleError(err, res);
  }
}

async function create(req, res) {
  try {
    const { assetName, assetType, serialNumber, warrantyDate } = req.body;
    if (!assetName || !assetType || !serialNumber || !warrantyDate) {
      return res.status(400).json({ error: 'assetName, assetType, serialNumber, warrantyDate required.' });
    }
    const asset = await Asset.create({ assetName, assetType, serialNumber, warrantyDate });
    res.status(201).json(asset);
  } catch (err) {
    handleError(err, res);
  }
}

async function get(req, res) {
  try {
    const asset = await Asset.findById(req.params.id).populate('assignedTo', 'name email');
    if (!asset) return res.status(404).json({ error: 'Asset not found.' });
    res.json(asset);
  } catch (err) {
    handleError(err, res);
  }
}

async function update(req, res) {
  try {
    const asset = await Asset.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');
    if (!asset) return res.status(404).json({ error: 'Asset not found.' });
    res.json(asset);
  } catch (err) {
    handleError(err, res);
  }
}

async function remove(req, res) {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ error: 'Asset not found.' });
    res.json({ message: 'Asset deleted.' });
  } catch (err) {
    handleError(err, res);
  }
}

module.exports = { list, create, get, update, remove };
