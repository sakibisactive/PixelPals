import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Pet from '../models/Pet.js';

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, error: 'Username, email, and password required.' });
    }

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Username or Email already registered.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      passwordHash,
      coins: 150, // bonus starter coins
    });

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET || 'pixelpals_secret_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        coins: user.coins,
        inventory: user.inventory,
        currentPetId: user.currentPetId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ success: false, error: 'Invalid username or password.' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ success: false, error: 'Invalid username or password.' });

    // Daily login bonus check
    const now = new Date();
    const lastLogin = new Date(user.lastLogin || 0);
    const diffDays = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));

    let bonusCoins = 0;
    if (diffDays >= 1) {
      user.dailyStreak = diffDays === 1 ? user.dailyStreak + 1 : 1;
      bonusCoins = 50 * user.dailyStreak;
      user.coins += bonusCoins;
      user.lastLogin = now;
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET || 'pixelpals_secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      bonusCoins,
      dailyStreak: user.dailyStreak,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        coins: user.coins,
        inventory: user.inventory,
        currentPetId: user.currentPetId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    let currentPet = null;
    if (user.currentPetId) {
      currentPet = await Pet.findOne({ petId: user.currentPetId });
    }

    res.json({ success: true, user, currentPet });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
