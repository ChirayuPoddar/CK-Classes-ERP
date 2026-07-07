const express = require('express')
const router = express.Router()
const AttendanceController = require('../controllers/AttendanceController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')

// Delete operation is restricted to admin only, other operations accessible to both admin and teacher
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getSessions)
router.get('/timetable-status', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getTimetableSlotsStatus)
router.get('/analytics', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getAnalytics)
router.get('/analytics/roster', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getRoster)
router.get('/student/:id', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getStudentProfile)
router.get('/settings', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getSettings)
router.put('/settings', verifyToken, roleGuard(['admin']), AttendanceController.updateSettings)
router.get('/timeline', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getTimeline)
router.post('/bulk', verifyToken, roleGuard(['admin']), AttendanceController.bulkUpdate)
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getSessionById)
router.post('/', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.createSession)
router.put('/:id', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.updateSession)
router.delete('/:id', verifyToken, roleGuard(['admin']), AttendanceController.deleteSession)
router.get('/:id/override-history', verifyToken, roleGuard(['admin', 'teacher']), AttendanceController.getOverrideHistory)

module.exports = router
