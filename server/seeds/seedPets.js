import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Pet from '../models/Pet.js';
import User from '../models/User.js';
import PetAction from '../models/PetAction.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const PET_TYPES_DATA = [
  {
    type: 'Cat',
    name: 'Whiskers',
    color: '#f59e0b',
    description: 'Independent feline companion. Loses happiness 30% slower than other pets.',
    difficulty: 'Easy',
    traits: 'Independent • Slow Happiness Decay',
    defaultStats: { hunger: 80, happiness: 85, energy: 75, health: 90, cleanliness: 80 },
  },
  {
    type: 'Dog',
    name: 'Barkley',
    color: '#8b5cf6',
    description: 'Loyal & energetic dog. Gains +20% extra happiness when playing games.',
    difficulty: 'Easy',
    traits: 'Social • Play Bonus (+20%)',
    defaultStats: { hunger: 75, happiness: 90, energy: 85, health: 85, cleanliness: 70 },
  },
  {
    type: 'Dragon',
    name: 'Ignis',
    color: '#ef4444',
    description: 'Majestic mythical dragon. Demanding to keep happy, but awards double experience points.',
    difficulty: 'Hard',
    traits: 'Mythical • Double XP (2x)',
    defaultStats: { hunger: 70, happiness: 70, energy: 90, health: 95, cleanliness: 75 },
  },
  {
    type: 'Unicorn',
    name: 'Sparkle',
    color: '#ec4899',
    description: 'Magical horned pet with healing aura. Health restores 50% faster during medical care.',
    difficulty: 'Medium',
    traits: 'Magical • Fast Healing (+50%)',
    defaultStats: { hunger: 75, happiness: 80, energy: 80, health: 90, cleanliness: 85 },
  },
  {
    type: 'Robot',
    name: 'Byte-01',
    color: '#06b6d4',
    description: 'High-tech cybernetic pet. Cleanliness decays 50% slower; recharges energy when resting.',
    difficulty: 'Medium',
    traits: 'Cybernetic • Low Cleanliness Decay',
    defaultStats: { hunger: 85, happiness: 75, energy: 95, health: 95, cleanliness: 90 },
  },
];

export const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<db_password>')) {
    console.log('⚠️ Seed skipped: MONGODB_URI is not configured yet.');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('🌱 Connected to MongoDB Atlas for database seeding...');

    // Clear existing collection records if desired, or skip duplicate IDs
    await Pet.deleteMany({ petId: { $in: PET_TYPES_DATA.map((p) => `seed_${p.type.toLowerCase()}`) } });

    // Seed Demo Users
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('PixelUser2026!', salt);

    const demoUser = await User.findOneAndUpdate(
      { username: 'PixelMaster' },
      {
        username: 'PixelMaster',
        email: 'master@pixelpals.com',
        passwordHash,
        coins: 500,
        inventory: [
          { itemName: 'Delicious Treat', quantity: 5, category: 'food' },
          { itemName: 'Gourmet Feast', quantity: 2, category: 'food' },
          { itemName: 'Interactive Toy Ball', quantity: 2, category: 'toy' },
          { itemName: 'Emergency Medkit', quantity: 3, category: 'medicine' },
        ],
      },
      { upsert: true, new: true }
    );

    // Create 5 sample Pets
    for (const data of PET_TYPES_DATA) {
      const petId = `seed_${data.type.toLowerCase()}`;
      const pet = await Pet.create({
        petId,
        petName: data.name,
        petType: data.type,
        petColor: data.color,
        stats: data.defaultStats,
        statsMax: 100,
        age: 12,
        level: 3,
        experiencePoints: 45,
        lastUpdated: new Date(),
        isAlive: true,
      });

      await PetAction.create({
        petId,
        actionType: 'adopt',
        notes: `Demo seed pet ${data.name} initialized.`,
        statChanges: data.defaultStats,
      });

      console.log(`  └─ Seeded Pet: ${data.name} (${data.type})`);
    }

    // Set demo user's current pet to whiskers
    demoUser.currentPetId = 'seed_cat';
    await demoUser.save();

    console.log('✅ Seed Database finished successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

if (process.argv[1].endsWith('seedPets.js')) {
  seedDatabase();
}
