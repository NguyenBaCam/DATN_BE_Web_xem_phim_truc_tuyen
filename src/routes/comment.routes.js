const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { protect } = require('../middlewares/auth.middleware');
const { commentLimiter } = require('../middlewares/rateLimit.middleware');
const { validate } = require('../middlewares/validation.middleware');
const commentSchema = require('../validators/comment.validator');

router.get('/:MaPhim', commentController.getComments);
router.post('/:MaPhim', commentLimiter, protect, validate(commentSchema.create), commentController.createComment);
router.put('/:id', protect, validate(commentSchema.update), commentController.updateComment);
router.delete('/:id', protect, commentController.deleteComment);
router.post('/:id/like', protect, commentController.likeComment);

module.exports = router;