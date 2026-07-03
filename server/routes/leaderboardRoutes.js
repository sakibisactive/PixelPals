import express from 'express';
import { getLeaderboard, getGraveyard } from '../controllers/leaderboardController.js';

const router = express.Router();

router.get('/', getLeaderboard);
router.get('/graveyard', getGraveyard);

export default router;
