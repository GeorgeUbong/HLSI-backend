
import { Router } from 'express';
import {
  getCatalogById,
  getCatalogs,
  getProducts,
} from '../controllers/app.controllers';

const router = Router();

router.get('/products', getProducts);
router.get('/catalogs', getCatalogs);
router.get('/catalogs/:id', getCatalogById);

export default router;
