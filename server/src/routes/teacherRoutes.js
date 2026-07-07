const express = require('express')
const router = express.Router()
const TeacherController = require('../controllers/TeacherController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { validateCreateTeacher, validateUpdateTeacher } = require('../validators/teacherValidator')
const { uploadPhoto } = require('../middlewares/uploadMiddleware')

// Routes accessible to admins & teachers
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), TeacherController.getAllTeachers)
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), TeacherController.getTeacherById)

// Routes restricted to admins only
router.post('/', verifyToken, roleGuard(['admin']), validateCreateTeacher, TeacherController.createTeacher)
router.put('/:id', verifyToken, roleGuard(['admin']), validateUpdateTeacher, TeacherController.updateTeacher)
router.delete('/bulk', verifyToken, roleGuard(['admin']), TeacherController.bulkDeleteTeachers)
router.delete('/:id', verifyToken, roleGuard(['admin']), TeacherController.deleteTeacher)

router.post('/:id/photo', verifyToken, roleGuard(['admin']), uploadPhoto.single('photo'), TeacherController.uploadTeacherPhoto)
router.delete('/:id/photo', verifyToken, roleGuard(['admin']), TeacherController.deleteTeacherPhoto)

module.exports = router
