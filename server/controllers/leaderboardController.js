import Pet from '../models/Pet.js';

export const getLeaderboard = async (req, res) => {
  try {
    const topPets = await Pet.find({ isAlive: true })
      .sort({ level: -1, experiencePoints: -1, age: -1 })
      .limit(10)
      .select('petId petName petType level experiencePoints age petColor accessory stats');

    res.json({ success: true, leaderboard: topPets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getGraveyard = async (req, res) => {
  try {
    const deceasedPets = await Pet.find({ isAlive: false })
      .sort({ updatedAt: -1 })
      .limit(20)
      .select('petId petName petType level age deathReason lastUpdated petColor');

    res.json({ success: true, graveyard: deceasedPets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
