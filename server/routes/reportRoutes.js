const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { reportValidationRules, validate } = require('../middleware/validateReport');

// Statistics route
router.get('/stats', reportController.getStats);

// Report CRUD routes
router.get('/', reportController.getAllReports);
router.get('/:id', reportController.getReportById);
router.post('/', reportValidationRules, validate, reportController.createReport);
router.put('/:id', reportController.updateReport);
router.delete('/:id', reportController.deleteReport);

module.exports = router;
