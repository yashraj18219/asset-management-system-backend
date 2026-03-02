function handleError(err, res) {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(err.errors).map(e => e.message).join(', ') });
  }
  if (err.code === 11000) {
    return res.status(400).json({ error: 'Duplicate value. Record already exists.' });
  }
  res.status(500).json({ error: err.message || 'Internal server error.' });
}

module.exports = { handleError };
