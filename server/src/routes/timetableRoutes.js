const express = require('express')
const router = express.Router()
const TimetableController = require('../controllers/TimetableController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')

router.get('/', verifyToken, TimetableController.getTimetableForClass)
router.get('/:id', verifyToken, TimetableController.getTimetableById)
router.post('/check-conflict', verifyToken, roleGuard(['admin']), TimetableController.checkConflict)
router.post('/', verifyToken, roleGuard(['admin']), TimetableController.createTimetableSlot)
router.put('/:id', verifyToken, roleGuard(['admin']), TimetableController.updateTimetableSlot)
router.delete('/:id', verifyToken, roleGuard(['admin']), TimetableController.deleteTimetableSlot)

module.exports = router
