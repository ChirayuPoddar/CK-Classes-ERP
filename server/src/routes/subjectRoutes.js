const express = require('express')
const router = express.Router()
const SubjectController = require('../controllers/subjectController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { validateCreateSubject, validateUpdateSubject } = require('../validators/subjectValidator')

// Routes accessible to admins & teachers
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), SubjectController.getAllSubjects)
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), SubjectController.getSubjectById)

// Routes restricted to admins only
router.post('/', verifyToken, roleGuard(['admin']), validateCreateSubject, SubjectController.createSubject)
router.put('/:id', verifyToken, roleGuard(['admin']), validateUpdateSubject, SubjectController.updateSubject)
router.delete('/bulk', verifyToken, roleGuard(['admin']), SubjectController.bulkDeleteSubjects)
router.delete('/:id', verifyToken, roleGuard(['admin']), SubjectController.deleteSubject)

module.exports = router
