import Pet from '../models/Pet.js';
import PetAction from '../models/PetAction.js';
import User from '../models/User.js';
import { cacheService } from '../config/redis.js';

let systemBroadcast = '';

export const verifyAdminPassword = (req, res, next) => {
  const password = req.headers['x-admin-password'] || req.body.adminPassword;
  const master = process.env.ADMIN_MASTER_PASSWORD || 'PixelMaster2026!';
  if (password !== master) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Invalid master admin password.' });
  }
  next();
};

export const getAnalytics = async (req, res) => {
  try {
    const totalPets = await Pet.countDocuments();
    const activePets = await Pet.countDocuments({ isAlive: true });
    const deceasedPets = await Pet.countDocuments({ isAlive: false });

    const pets = await Pet.find().lean();
    const totalLifespanHours = pets.reduce((acc, p) => acc + (p.age || 0), 0);
    const avgLifespan = totalPets > 0 ? (totalLifespanHours / totalPets).toFixed(1) : 0;

    // Pet type breakdown
    const petTypeCounts = {};
    const deathReasons = {};
    pets.forEach((p) => {
      petTypeCounts[p.petType] = (petTypeCounts[p.petType] || 0) + 1;
      if (!p.isAlive && p.deathReason) {
        deathReasons[p.deathReason] = (deathReasons[p.deathReason] || 0) + 1;
      }
    });

    const mostPopularType = Object.entries(petTypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Cat';

    res.json({
      success: true,
      analytics: {
        totalPets,
        activePets,
        deceasedPets,
        avgLifespanHours: Number(avgLifespan),
        mostPopularType,
        petTypeCounts,
        deathReasons,
        broadcastMessage: systemBroadcast,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const resurrectPet = async (req, res) => {
  try {
    const { petId } = req.body;
    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    pet.isAlive = true;
    pet.deathReason = '';
    pet.stats = {
      hunger: 90,
      happiness: 90,
      energy: 90,
      health: 100,
      cleanliness: 90,
    };
    pet.lastUpdated = new Date();
    await pet.save();

    await PetAction.create({
      petId,
      actionType: 'resurrect',
      notes: 'Pet resurrected by Admin Override',
      statChanges: { health: 100 },
    });

    await cacheService.del(`pet:status:${petId}`);
    await cacheService.del(`pet:history:${petId}`);

    res.json({ success: true, message: `${pet.petName} has been successfully resurrected!`, pet });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const adjustPetStats = async (req, res) => {
  try {
    const { petId, stats } = req.body;
    let pet = await Pet.findOne({ petId });
    if (!pet) return res.status(404).json({ success: false, error: 'Pet not found.' });

    if (stats.hunger !== undefined) pet.stats.hunger = stats.hunger;
    if (stats.happiness !== undefined) pet.stats.happiness = stats.happiness;
    if (stats.energy !== undefined) pet.stats.energy = stats.energy;
    if (stats.health !== undefined) pet.stats.health = stats.health;
    if (stats.cleanliness !== undefined) pet.stats.cleanliness = stats.cleanliness;

    pet.lastUpdated = new Date();
    await pet.save();

    await cacheService.del(`pet:status:${petId}`);

    res.json({ success: true, message: 'Stats adjusted successfully.', pet });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const broadcastMessage = (req, res) => {
  const { message } = req.body;
  systemBroadcast = message || '';
  res.json({ success: true, message: 'System message broadcasted successfully.', broadcast: systemBroadcast });
};

export const getBroadcastMessage = (req, res) => {
  res.json({ success: true, broadcast: systemBroadcast });
};

export const exportPetsCSV = async (req, res) => {
  try {
    const pets = await Pet.find().lean();
    let csv = 'petId,petName,petType,level,ageHours,isAlive,health,hunger,happiness,energy,cleanliness,deathReason\n';

    pets.forEach((p) => {
      csv += `"${p.petId}","${p.petName}","${p.petType}",${p.level},${p.age},${p.isAlive},${p.stats.health},${p.stats.hunger},${p.stats.happiness},${p.stats.energy},${p.stats.cleanliness},"${p.deathReason || ''}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=pixelpals_export.csv');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
