import cron from 'node-cron';
import Pet from '../models/Pet.js';
import PetAction from '../models/PetAction.js';
import { cacheService } from '../config/redis.js';

/**
 * Computes dynamic pet stats based on exact time elapsed since last updated.
 * Returns updated pet fields (does not save directly unless instructed).
 */
export const calculatePetDecay = (pet) => {
  if (!pet.isAlive) return pet;

  const now = new Date();
  const lastUpdated = new Date(pet.lastUpdated || now);
  const diffMs = Math.max(0, now.getTime() - lastUpdated.getTime());
  const minutes = diffMs / (1000 * 60);

  if (minutes <= 0.05) return pet; // negligible time diff

  const statsMax = pet.statsMax || (100 + (pet.level - 1) * 5);
  let { hunger, happiness, energy, health, cleanliness } = pet.stats;

  // Custom Pet Type multipliers
  let happinessDecayRate = 1.0;
  let cleanlinessDecayRate = 0.5;

  if (pet.petType === 'Cat') {
    happinessDecayRate = 0.7; // 30% slower happiness decay
  } else if (pet.petType === 'Robot') {
    cleanlinessDecayRate = 0.25; // 50% slower cleanliness decay
  }

  // Energy
  if (pet.isSleeping) {
    energy = Math.min(statsMax, energy + 4.0 * minutes);
    if (energy >= statsMax) {
      pet.isSleeping = false; // Auto wake up when full energy
    }
  } else {
    energy = Math.max(0, energy - 1.5 * minutes);
  }

  // Hunger decay
  hunger = Math.max(0, hunger - 2.0 * minutes);

  // Happiness decay (faster if hunger < 30)
  const hungerPenaltyMultiplier = hunger < 30 ? 1.5 : 1.0;
  happiness = Math.max(0, happiness - happinessDecayRate * hungerPenaltyMultiplier * minutes);

  // Cleanliness decay
  cleanliness = Math.max(0, cleanliness - cleanlinessDecayRate * minutes);

  // Health decay triggers
  let healthDecayRate = 0;
  if (hunger === 0) {
    healthDecayRate += 3.0; // Severe hunger health drop
  }
  if (hunger < 30 || happiness < 30 || energy < 30 || cleanliness < 30) {
    healthDecayRate += 1.0; // Any low stat penalty
  }

  if (healthDecayRate > 0) {
    health = Math.max(0, health - healthDecayRate * minutes);
  }

  // Death check
  let isAlive = pet.isAlive;
  let deathReason = pet.deathReason || '';

  if (health <= 0) {
    isAlive = false;
    health = 0;
    if (hunger === 0) {
      deathReason = 'Starvation (Hunger reached zero)';
    } else if (cleanliness === 0) {
      deathReason = 'Infection from severe neglect';
    } else if (energy === 0) {
      deathReason = 'Extreme exhaustion';
    } else {
      deathReason = 'Multiple organ failure due to low vital stats';
    }
  }

  // Age increment (hours)
  const ageIncrementHours = minutes / 60;
  const age = Math.round((pet.age + ageIncrementHours) * 10) / 10;

  return {
    ...pet,
    stats: {
      hunger: Math.round(hunger * 10) / 10,
      happiness: Math.round(happiness * 10) / 10,
      energy: Math.round(energy * 10) / 10,
      health: Math.round(health * 10) / 10,
      cleanliness: Math.round(cleanliness * 10) / 10,
    },
    age,
    isAlive,
    deathReason,
    lastUpdated: now,
  };
};

/**
 * Calculates overall pet mood derived from average stats.
 */
export const calculateMood = (pet) => {
  if (!pet.isAlive) return { status: 'dead', emoji: '💀', message: `${pet.petName} has passed away.` };

  const { hunger, happiness, energy, health, cleanliness } = pet.stats;
  const avg = (hunger + happiness + energy + health + cleanliness) / 5;

  if (health < 25 || hunger < 20) {
    return { status: 'critical', emoji: '💀', message: "I'm in critical condition! Need immediate care!" };
  }
  if (avg < 40 || happiness < 30) {
    return { status: 'sad', emoji: '😢', message: "I feel lonely and uncared for..." };
  }
  if (avg < 70) {
    return { status: 'neutral', emoji: '😐', message: "I'm feeling okay, but a treat or game would be nice." };
  }
  return { status: 'happy', emoji: '😊', message: "I feel fantastic and full of energy!" };
};

/**
 * Processes level up check based on experience points.
 */
export const checkLevelUp = (pet, expGained) => {
  let xp = pet.experiencePoints + expGained;
  let level = pet.level;
  let statsMax = pet.statsMax || 100;
  let leveledUp = false;

  const xpNeeded = level * 100;
  if (xp >= xpNeeded) {
    level += 1;
    xp = xp - xpNeeded;
    statsMax += 5; // +5 capacity per level
    leveledUp = true;
  }

  return { level, experiencePoints: xp, statsMax, leveledUp };
};

/**
 * Node-cron job running every 5 minutes to persist decayed stats to DB.
 */
export const initCronJobs = () => {
  cron.schedule('*/5 * * * *', async () => {
    try {
      console.log('⏰ Running 5-minute background pet stat decay cron task...');
      const activePets = await Pet.find({ isAlive: true });

      for (const pet of activePets) {
        const updatedData = calculatePetDecay(pet.toObject());

        pet.stats = updatedData.stats;
        pet.age = updatedData.age;
        pet.isAlive = updatedData.isAlive;
        pet.deathReason = updatedData.deathReason;
        pet.isSleeping = updatedData.isSleeping;
        pet.lastUpdated = new Date();

        await pet.save();

        // Invalidate Redis status cache
        await cacheService.del(`pet:status:${pet.petId}`);

        if (!pet.isAlive) {
          await PetAction.create({
            petId: pet.petId,
            actionType: 'resurrect',
            notes: `Pet died: ${pet.deathReason}`,
            statChanges: { hunger: 0, happiness: 0, energy: 0, health: 0, cleanliness: 0 },
          });
        }
      }
      console.log(`✅ Background decay processed for ${activePets.length} pets.`);
    } catch (err) {
      console.error('❌ Error during background decay cron:', err.message);
    }
  });
};
