const express = require('express')
const router = express.Router()
const StudentController = require('../controllers/StudentController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { validateCreateStudent, validateUpdateStudent } = require('../validators/studentValidator')
const { uploadPhoto, uploadDocument } = require('../middlewares/uploadMiddleware')

// Route: Search students (must be defined BEFORE generic /:id route)
router.get('/search', verifyToken, roleGuard(['admin', 'teacher']), StudentController.searchStudents)

// Route: Get students by class
router.get('/class/:className', verifyToken, roleGuard(['admin', 'teacher']), StudentController.getStudentsByClass)

// Route: Upload / Replace profile photo
router.post('/:id/photo', verifyToken, roleGuard(['admin']), uploadPhoto.single('photo'), StudentController.uploadStudentPhoto)

// Route: Delete profile photo
router.delete('/:id/photo', verifyToken, roleGuard(['admin']), StudentController.deleteStudentPhoto)

// Route: Get promotion candidate count
router.get('/promote/count', verifyToken, roleGuard(['admin']), StudentController.getPromotionCount)

// Route: Promote students to new grade
router.post('/promote', verifyToken, roleGuard(['admin']), StudentController.promoteStudents)

// Route: Create student profile
router.post('/', verifyToken, roleGuard(['admin']), validateCreateStudent, StudentController.createStudent)

// Route: Get all paginated, sorted, and filtered students
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), StudentController.getAllStudents)

// Route: Get single student by ID
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), StudentController.getStudentById)

// Route: Update student profile
router.put('/:id', verifyToken, roleGuard(['admin']), validateUpdateStudent, StudentController.updateStudent)

// Route: Bulk delete students
router.delete('/bulk', verifyToken, roleGuard(['admin']), StudentController.bulkDeleteStudents)

// Route: Soft-delete student profile
router.delete('/:id', verifyToken, roleGuard(['admin']), StudentController.deleteStudent)

// Route: Restore soft-deleted student profile
router.patch('/:id/restore', verifyToken, roleGuard(['admin']), StudentController.restoreStudent)

module.exports = router
