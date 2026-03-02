const User = require('../models/User');
const { handleError } = require('../utils/errors');

async function list(req, res) {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search?.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }
    const users = await User.find(filter).select('-password').sort({ name: 1 });
    res.json(users);
  } catch (err) {
    handleError(err, res);
  }
}

async function updateRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const allowed = ['USER', 'MANAGER', 'ITTEAM'];
    if (!role || !allowed.includes(role)) {
      return res.status(400).json({ error: 'Valid role required: USER, MANAGER, or ITTEAM.' });
    }
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (err) {
    handleError(err, res);
  }
}

module.exports = { list, updateRole };
