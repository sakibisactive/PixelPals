import express from 'express';
import {
  adoptPet,
  getPetStatus,
  feedPet,
  playWithPet,
  cleanPet,
  sleepPet,
  healPet,
  getPetHistory,
  addJournalEntry,
} from '../controllers/petController.js';

const router = express.Router();

// 8 Required Core Endpoints & Journal
router.post('/adopt', adoptPet);
router.get('/:petId/status', getPetStatus);
router.post('/:petId/feed', feedPet);
router.post('/:petId/play', playWithPet);
router.post('/:petId/clean', cleanPet);
router.post('/:petId/sleep', sleepPet);
router.post('/:petId/heal', healPet);
router.get('/:petId/history', getPetHistory);
router.post('/:petId/journal', addJournalEntry);

export default router;
