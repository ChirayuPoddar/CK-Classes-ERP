const express = require('express')
const router = express.Router()
const HomeworkController = require('../controllers/homeworkController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { uploadDocument } = require('../middlewares/uploadMiddleware')
const { 
  validateCreateHomework, 
  validateUpdateHomework 
} = require('../validators/homeworkValidator')

// Read-only access routes (Available to admin, teacher, student, parent)
router.get('/', verifyToken, HomeworkController.getAllHomeworks)
router.get('/dashboard-stats', verifyToken, HomeworkController.getDashboardStats)
router.get('/:id', verifyToken, HomeworkController.getHomeworkById)

// CRUD modification routes (Restricted to admin and teacher only)
router.post('/', verifyToken, roleGuard(['admin', 'teacher']), uploadDocument.single('attachment'), validateCreateHomework, HomeworkController.createHomework)
router.put('/:id', verifyToken, roleGuard(['admin', 'teacher']), uploadDocument.single('attachment'), validateUpdateHomework, HomeworkController.updateHomework)
router.delete('/:id', verifyToken, roleGuard(['admin', 'teacher']), HomeworkController.deleteHomework)

module.exports = router
