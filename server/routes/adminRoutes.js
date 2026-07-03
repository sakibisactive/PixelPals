import express from 'express';
import {
  verifyAdminPassword,
  getAnalytics,
  resurrectPet,
  adjustPetStats,
  broadcastMessage,
  getBroadcastMessage,
  exportPetsCSV,
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/broadcast', getBroadcastMessage);

// Protected routes
router.use(verifyAdminPassword);
router.get('/analytics', getAnalytics);
router.post('/resurrect', resurrectPet);
router.post('/adjust-stats', adjustPetStats);
router.post('/broadcast', broadcastMessage);
router.get('/export-csv', exportPetsCSV);

export default router;
