const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Every route in this router requires authenticated Admin role
router.use(protect, authorize('admin'));

router.get('/overview', adminController.getOverview);
router.get('/users', adminController.getUsers);
router.patch('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.get('/products', adminController.getAllProducts);
router.patch('/products/:id', adminController.moderateProduct);
router.delete('/products/:id', adminController.deleteProduct);
router.get('/orders', adminController.getAllOrders);
router.patch('/orders/:id/refund', adminController.refundOrder);

module.exports = router;
