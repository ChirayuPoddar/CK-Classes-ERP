const express = require('express')
const router = express.Router()
const FeeStructureController = require('../controllers/feeStructureController')
const { verifyToken, roleGuard } = require('../middlewares/authMiddleware')
const { validateCreateFeeStructure, validateUpdateFeeStructure } = require('../validators/feeStructureValidator')

// Read-only access routes
router.get('/', verifyToken, roleGuard(['admin', 'teacher']), FeeStructureController.getAllFeeStructures)
router.get('/:id', verifyToken, roleGuard(['admin', 'teacher']), FeeStructureController.getFeeStructureById)

// CRUD modification routes restricted to admin only
router.post('/', verifyToken, roleGuard(['admin']), validateCreateFeeStructure, FeeStructureController.createFeeStructure)
router.put('/:id', verifyToken, roleGuard(['admin']), validateUpdateFeeStructure, FeeStructureController.updateFeeStructure)
router.delete('/bulk', verifyToken, roleGuard(['admin']), FeeStructureController.bulkDeleteFeeStructures)
router.delete('/:id', verifyToken, roleGuard(['admin']), FeeStructureController.deleteFeeStructure)

module.exports = router
