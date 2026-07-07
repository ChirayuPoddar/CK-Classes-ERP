const multer = require('multer')

const storage = multer.memoryStorage()

// Photo upload configuration
const photoFilter = (req, file, cb) => {
  const allowedMimetypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  if (allowedMimetypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid image type. Allowed formats: jpg, jpeg, png, webp'), false)
  }
}

const uploadPhoto = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: photoFilter
})

// Document upload configuration
const documentFilter = (req, file, cb) => {
  const allowedMimetypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ]
  if (allowedMimetypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid document type. Allowed formats: pdf, jpg, jpeg, png'), false)
  }
}

const uploadDocument = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: documentFilter
})

module.exports = {
  uploadPhoto,
  uploadDocument
}
