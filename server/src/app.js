const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const morgan = require('morgan')
const errorHandler = require('./middlewares/errorHandler')
const authRoutes = require('./routes/authRoutes')
const studentRoutes = require('./routes/studentRoutes')
const teacherRoutes = require('./routes/teacherRoutes')
const subjectRoutes = require('./routes/subjectRoutes')
const timetableRoutes = require('./routes/timetableRoutes')
const periodRoutes = require('./routes/periodRoutes')
const attendanceRoutes = require('./routes/attendanceRoutes')
const feeStructureRoutes = require('./routes/feeStructureRoutes')
const studentFeeRoutes = require('./routes/studentFeeRoutes')
const homeworkRoutes = require('./routes/homeworkRoutes')

const app = express()

// Middleware setups
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// CORS setup
const clientOrigin = process.env.NODE_ENV === 'production' 
  ? 'https://yourproductiondomain.com' 
  : 'http://localhost:5173'

app.use(cors({
  origin: clientOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}))

// Root / health endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date() })
})

// Route mappings
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/students', studentRoutes)
app.use('/api/v1/teachers', teacherRoutes)
app.use('/api/v1/subjects', subjectRoutes)
app.use('/api/v1/timetable', timetableRoutes)
app.use('/api/v1/periods', periodRoutes)
app.use('/api/v1/attendance', attendanceRoutes)
app.use('/api/v1/fee-structures', feeStructureRoutes)
app.use('/api/v1/student-fees', studentFeeRoutes)
app.use('/api/v1/homework', homeworkRoutes)

// Universal fallback
app.use((req, res, next) => {
  const error = new Error(`Resource Not Found - ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
})

// Central Error Handler
app.use(errorHandler)

module.exports = app
