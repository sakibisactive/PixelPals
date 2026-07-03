import crypto from 'crypto';
import Pet from '../models/Pet.js';
import User from '../models/User.js';
import PetAction from '../models/PetAction.js';
import { cacheService } from '../config/redis.js';
import { calculatePetDecay, calculateMood, checkLevelUp } from '../services/decayService.js';

// 1. POST /api/pets/adopt
export const adoptPet = async (req, res) => {
  try {
    const { petType, petName, petColor, userId } = req.body;

    if (!petName || !petType) {
      return res.status(400).json({ success: false, error: 'petName and petType are required.' });
    }

    const validTypes = ['Cat', 'Dog', 'Dragon', 'Unicorn', 'Robot'];
    if (!validTypes.includes(petType)) {
      return res.status(400).json({ success: false, error: 'Invalid pet type. Must be Cat, Dog, Dragon, Unicorn, or Robot.' });
    }

    const petId = 'pet_' + crypto.randomBytes(6).toString('hex');

    const defaultColors = {
      Cat: '#f59e0b',
      Dog: '#8b5cf6',
      Dragon: '#ef4444',
      Unicorn: '#ec4899',
      Robot: '#06b6d4',
    };

    const pet = await Pet.create({
      petId,
      petName,
      petType,
      petColor: petColor || defaultColors[petType] || '#6366f1',
      stats: {
        hunger: 75,
        happiness: 75,
        energy: 80,
        health: 75,
        cleanliness: 75,
      },
      statsMax: 100,
      age: 0,
      level: 1,
      experiencePoints: 0,
      lastUpdated: new Date(),
      isAlive: true,
    });

    // Record action log
    await PetAction.create({
      petId,
      actionType: 'adopt',
      notes: `Adopted ${petName} the ${petType}!`,
      statChanges: { hunger: 75, happiness: 75, energy: 80, health: 75, cleanliness: 75 },
    });

    // Update user's current pet if userId passed
    if (userId) {
      await User.findByIdAndUpdate(userId, { currentPetId: petId });
    }

    res.status(201).json({ success: true, pet });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 2. GET /api/pets/:petId/status
export const getPetStatus = async (req, res) => {
  try {
    const { petId } = req.params;
    const cacheKey = `pet:status:${petId}`;

    // Redis Cache check
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return res.json({ success: true, source: 'cache', ...cached });
    }

    let pet = await Pet.findOne({ petId });
    if (!pet) {
      return res.status(404).json({ success: false, error: 'Pet not found.' });
    }

    // Compute real-time decay
    const updated = calculatePetDecay(pet.toObject());

    // Save to DB if stats decayed
    pet.stats = updated.stats;
    pet.age = updated.age;
    pet.isAlive = updated.isAlive;
    pet.deathReason = updated.deathReason;
    pet.isSleeping = updated.isSleeping;
    pet.lastUpdated = new Date();
    await pet.save();

    const mood = calculateMood(pet);
    const responsePayload = {
      pet,
      mood,
      warnings: Object.entries(pet.stats)
        .filter(([_, val]) => val < 40)
        .map(([stat, val]) => `${stat.toUpperCase()} is critically low (${val}%)!`),
    };

    // Cache status for 30s
    await cacheService.set(cacheKey, responsePayload, 30);

    res.json({ success: true, source: 'db', ...responsePayload });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper to check pet alive & awake
const validatePetState = (pet) => {
  if (!pet.isAlive) {
    return { valid: false, message: `${pet.petName} is deceased. Please resurrect or adopt a new pet.` };
  }
  return { valid: true };
};

// 3. POST /api/pets/:petId/feed
export const feedPet = async (req, res) => {
  try {
    const { petId } = req.params;
    const { foodType = 'regular' } = req.body;

    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    const check = validatePetState(pet);
    if (!check.valid) return res.status(400).json({ success: false, error: check.message });

    pet = calculatePetDecay(pet.toObject());

    let hungerGain = 15;
    let happyGain = 10;
    let expGained = 15;

    if (foodType === 'premium') {
      hungerGain = 25;
      happyGain = 15;
      expGained = 25;
    } else if (foodType === 'treat') {
      hungerGain = 5;
      happyGain = 20;
      expGained = 10;
    }

    const statsMax = pet.statsMax || 100;
    const oldHunger = pet.stats.hunger;
    const oldHappy = pet.stats.happiness;

    pet.stats.hunger = Math.min(statsMax, pet.stats.hunger + hungerGain);
    pet.stats.happiness = Math.min(statsMax, pet.stats.happiness + happyGain);

    // EXP and level up check (Dragon gets 2x EXP)
    if (pet.petType === 'Dragon') expGained *= 2;
    const lvlResult = checkLevelUp(pet, expGained);
    pet.level = lvlResult.level;
    pet.experiencePoints = lvlResult.experiencePoints;
    pet.statsMax = lvlResult.statsMax;

    pet.lastUpdated = new Date();
    await Pet.updateOne({ petId }, pet);

    // Record action log
    const statChanges = {
      hunger: pet.stats.hunger - oldHunger,
      happiness: pet.stats.happiness - oldHappy,
    };
    await PetAction.create({ petId, actionType: 'feed', statChanges, notes: `Fed ${foodType} food` });

    // Invalidate Redis caches
    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    const mood = calculateMood(pet);
    res.json({ success: true, pet, mood, statChanges, leveledUp: lvlResult.leveledUp });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 4. POST /api/pets/:petId/play
export const playWithPet = async (req, res) => {
  try {
    const { petId } = req.params;
    const { gameType = 'fetch', minigameScore = 0 } = req.body;

    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    const check = validatePetState(pet);
    if (!check.valid) return res.status(400).json({ success: false, error: check.message });

    if (pet.isSleeping) {
      return res.status(400).json({ success: false, error: `${pet.petName} is sleeping!` });
    }

    pet = calculatePetDecay(pet.toObject());

    let happyGain = 20;
    let energyLoss = 15;
    let expGained = 20;

    if (gameType === 'tug-of-war') {
      happyGain = 25;
      energyLoss = 20;
      expGained = 25;
    } else if (gameType === 'puzzle') {
      happyGain = 30;
      energyLoss = 10;
      expGained = 35;
    } else if (gameType === 'minigame') {
      happyGain = Math.min(45, 20 + Math.floor(minigameScore / 2));
      energyLoss = 12;
      expGained = 30 + minigameScore;
    }

    // Dog bonus (+20% happiness gain)
    if (pet.petType === 'Dog') happyGain = Math.round(happyGain * 1.2);
    if (pet.petType === 'Dragon') expGained *= 2;

    const statsMax = pet.statsMax || 100;
    const oldHappy = pet.stats.happiness;
    const oldEnergy = pet.stats.energy;

    pet.stats.happiness = Math.min(statsMax, pet.stats.happiness + happyGain);
    pet.stats.energy = Math.max(0, pet.stats.energy - energyLoss);

    const lvlResult = checkLevelUp(pet, expGained);
    pet.level = lvlResult.level;
    pet.experiencePoints = lvlResult.experiencePoints;
    pet.statsMax = lvlResult.statsMax;

    pet.lastUpdated = new Date();
    await Pet.updateOne({ petId }, pet);

    const statChanges = {
      happiness: pet.stats.happiness - oldHappy,
      energy: pet.stats.energy - oldEnergy,
    };
    await PetAction.create({ petId, actionType: 'play', statChanges, notes: `Played ${gameType}` });

    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    const mood = calculateMood(pet);
    res.json({ success: true, pet, mood, statChanges, leveledUp: lvlResult.leveledUp });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 5. POST /api/pets/:petId/clean
export const cleanPet = async (req, res) => {
  try {
    const { petId } = req.params;
    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    const check = validatePetState(pet);
    if (!check.valid) return res.status(400).json({ success: false, error: check.message });

    pet = calculatePetDecay(pet.toObject());

    const statsMax = pet.statsMax || 100;
    const oldClean = pet.stats.cleanliness;
    const oldHappy = pet.stats.happiness;

    pet.stats.cleanliness = Math.min(statsMax, pet.stats.cleanliness + 30);
    pet.stats.happiness = Math.min(statsMax, pet.stats.happiness + 5);

    let expGained = 15;
    if (pet.petType === 'Dragon') expGained *= 2;
    const lvlResult = checkLevelUp(pet, expGained);
    pet.level = lvlResult.level;
    pet.experiencePoints = lvlResult.experiencePoints;
    pet.statsMax = lvlResult.statsMax;

    pet.lastUpdated = new Date();
    await Pet.updateOne({ petId }, pet);

    const statChanges = {
      cleanliness: pet.stats.cleanliness - oldClean,
      happiness: pet.stats.happiness - oldHappy,
    };
    await PetAction.create({ petId, actionType: 'clean', statChanges, notes: 'Groomed & cleaned pet' });

    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    const mood = calculateMood(pet);
    res.json({ success: true, pet, mood, statChanges, leveledUp: lvlResult.leveledUp });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 6. POST /api/pets/:petId/sleep
export const sleepPet = async (req, res) => {
  try {
    const { petId } = req.params;
    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    const check = validatePetState(pet);
    if (!check.valid) return res.status(400).json({ success: false, error: check.message });

    pet = calculatePetDecay(pet.toObject());

    const statsMax = pet.statsMax || 100;
    let happyPenalty = 0;

    if (!pet.isSleeping) {
      // Toggle to sleeping
      pet.isSleeping = true;
      if (pet.stats.energy > 60) {
        happyPenalty = 5; // Forced sleep when not tired penalty
        pet.stats.happiness = Math.max(0, pet.stats.happiness - 5);
      }
      pet.stats.energy = Math.min(statsMax, pet.stats.energy + 40);
      pet.stats.hunger = Math.max(0, pet.stats.hunger - 10);
    } else {
      // Wake up
      pet.isSleeping = false;
    }

    pet.lastUpdated = new Date();
    await Pet.updateOne({ petId }, pet);

    const statChanges = { energy: 40, hunger: -10, happiness: -happyPenalty };
    await PetAction.create({
      petId,
      actionType: 'sleep',
      statChanges,
      notes: pet.isSleeping ? 'Put pet to sleep' : 'Woke pet up',
    });

    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    const mood = calculateMood(pet);
    res.json({ success: true, pet, mood, statChanges });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 7. POST /api/pets/:petId/heal
export const healPet = async (req, res) => {
  try {
    const { petId } = req.params;
    const { userId } = req.body;

    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    if (!pet.isAlive) {
      return res.status(400).json({ success: false, error: 'Cannot heal a dead pet. Use resurrection.' });
    }

    // Deduct medkit from inventory if userId provided
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        const medkit = user.inventory.find((i) => i.itemName === 'Medkit');
        if (!medkit || medkit.quantity < 1) {
          return res.status(400).json({ success: false, error: 'You do not have a Medkit in inventory.' });
        }
        medkit.quantity -= 1;
        user.inventory = user.inventory.filter((i) => i.quantity > 0);
        await user.save();
      }
    }

    pet = calculatePetDecay(pet.toObject());

    const statsMax = pet.statsMax || 100;
    const oldHealth = pet.stats.health;

    let healthGain = 30;
    if (pet.petType === 'Unicorn') healthGain = 45; // Unicorn 50% faster healing trait

    pet.stats.health = Math.min(statsMax, pet.stats.health + healthGain);
    pet.stats.hunger = Math.max(0, pet.stats.hunger - 15);

    pet.lastUpdated = new Date();
    await Pet.updateOne({ petId }, pet);

    const statChanges = { health: pet.stats.health - oldHealth, hunger: -15 };
    await PetAction.create({ petId, actionType: 'medicate', statChanges, notes: 'Administered medical care' });

    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    const mood = calculateMood(pet);
    res.json({ success: true, pet, mood, statChanges });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 8. GET /api/pets/:petId/history
export const getPetHistory = async (req, res) => {
  try {
    const { petId } = req.params;
    const cacheKey = `pet:history:${petId}`;

    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return res.json({ success: true, source: 'cache', history: cached });
    }

    const history = await PetAction.find({ petId })
      .sort({ timestamp: -1 })
      .limit(20);

    await cacheService.set(cacheKey, history, 60);

    res.json({ success: true, source: 'db', history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Journal Endpoint: POST /api/pets/:petId/journal
export const addJournalEntry = async (req, res) => {
  try {
    const { petId } = req.params;
    const { notes } = req.body;

    if (!notes) return res.status(400).json({ success: false, error: 'Note content is required.' });

    const action = await PetAction.create({
      petId,
      actionType: 'journal',
      notes,
      statChanges: { hunger: 0, happiness: 0, energy: 0, health: 0, cleanliness: 0 },
    });

    await cacheService.del(`pet:history:${petId}`);
    res.json({ success: true, entry: action });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
