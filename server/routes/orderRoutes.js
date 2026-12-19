const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', orderController.createOrder);
router.get('/my-purchases', orderController.getMyPurchases);
router.get('/my-sales', orderController.getMySales);
router.get('/dashboard-stats', orderController.getDashboardStats);

module.exports = router;
