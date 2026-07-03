import express from 'express';
import { getShopCatalog, buyItem } from '../controllers/shopController.js';

const router = express.Router();

router.get('/items', getShopCatalog);
router.post('/buy', buyItem);

export default router;
