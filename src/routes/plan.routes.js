const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// Định tuyến công khai
router.get('/active', planController.getActivePlans);

// Định tuyến admin
router.use(protect);
router.use(authorize('admin'));

router.get('/', planController.getAllPlans);
router.get('/statistics', planController.getPlanStatistics);
router.get('/:id', planController.getPlanById);
router.post('/', planController.createPlan);
router.put('/:id', planController.updatePlan);
router.delete('/:id', planController.deletePlan);
router.patch('/:id/toggle', planController.togglePlanStatus);

// Định tuyến lịch sử thanh toán
router.get('/:id/payments', planController.getPlanPaymentHistory);
router.get('/payments/all', planController.getAllPaymentHistory);
router.get('/:id/active-users', planController.getActiveUserCount);

module.exports = router;
