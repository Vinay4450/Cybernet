const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register/Login user (simplified for demo)
router.post('/auth', async (req, res) => {
  try {
    const { username, role } = req.body;
    
    // Find or create user
    let user = await User.findOne({ username });
    
    if (!user) {
      user = await User.create({
        username,
        role
      });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user stats
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 