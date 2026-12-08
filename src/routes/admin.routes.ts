
import { Router } from 'express';
import {
  createCatalog,
  createProduct,
  deleteCatalog,
  deleteProduct,
  getCatalog,
  getInventoryStats,
  login,
  updateCatalog,
  updateProduct,
  updateStatus,
} from '../controllers/admin.controllers';
import { authenticateToken } from '../middlewares/app.middlewares';
import { uploadProductImagesMiddleware } from '../middlewares/upload.middleware';

const router = Router();

router.post('/login', login);

router.get('/stats', authenticateToken, getInventoryStats);

router.post('/catalogs', authenticateToken, createCatalog);
router.get('/catalogs', authenticateToken, getCatalog);
router.get('/catalogs/:id', authenticateToken, getCatalog);
router.put('/catalogs/:id', authenticateToken, updateCatalog);
router.delete('/catalogs/:id', authenticateToken, deleteCatalog);

router.post(
  '/create',
  authenticateToken,
  uploadProductImagesMiddleware,
  createProduct
);
router.put(
  '/:id',
  authenticateToken,
  uploadProductImagesMiddleware,
  updateProduct
);
router.patch('/:type/:id/status', authenticateToken, updateStatus);
router.delete('/:id', authenticateToken, deleteProduct);


export default router;
