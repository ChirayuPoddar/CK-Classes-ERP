const express = require('express')
const router = express.Router()
const StudentFeeController = require('../controllers/studentFeeController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { 
  validateCreateStudentFee, 
  validateUpdateStudentFee,
  validateRecordPayment 
} = require('../validators/studentFeeValidator')

// Read-only access routes
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), StudentFeeController.getAllStudentFees)
router.get('/dashboard-stats', verifyToken, roleGuard(['admin', 'teacher']), StudentFeeController.getDashboardStats)
router.get('/receipts', verifyToken, roleGuard(['admin', 'teacher']), StudentFeeController.getReceipts)
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), StudentFeeController.getStudentFeeById)

// CRUD modification routes restricted to admin only
router.post('/', verifyToken, roleGuard(['admin']), validateCreateStudentFee, StudentFeeController.createStudentFee)
router.put('/:id', verifyToken, roleGuard(['admin']), validateUpdateStudentFee, StudentFeeController.updateStudentFee)
router.post('/:id/payments', verifyToken, roleGuard(['admin']), validateRecordPayment, StudentFeeController.addPayment)
router.delete('/bulk', verifyToken, roleGuard(['admin']), StudentFeeController.bulkDeleteStudentFees)
router.delete('/:id', verifyToken, roleGuard(['admin']), StudentFeeController.deleteStudentFee)

module.exports = router
