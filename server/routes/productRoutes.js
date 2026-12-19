const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/', productController.getProducts);
router.get('/mine', protect, productController.getMyProducts);
router.get('/:id', optionalAuth, productController.getProductById);
router.post('/', protect, productController.createProduct);
router.put('/:id', protect, productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);
router.post('/:id/reviews', protect, productController.addReview);

module.exports = router;
