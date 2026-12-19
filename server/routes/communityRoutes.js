const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', communityController.getPosts);
router.post('/', protect, communityController.createPost);
router.post('/:id/like', protect, communityController.toggleLike);
router.patch('/:id/pin', protect, authorize('admin'), communityController.togglePin);
router.delete('/:id', protect, communityController.deletePost);

module.exports = router;
