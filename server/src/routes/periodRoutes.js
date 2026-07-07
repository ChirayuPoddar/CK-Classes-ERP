const express = require('express')
const router = express.Router()
const PeriodController = require('../controllers/PeriodController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')

router.get('/', verifyToken, PeriodController.getAllPeriods)
router.post('/bulk', verifyToken, roleGuard(['admin']), PeriodController.bulkReplacePeriods)

module.exports = router
