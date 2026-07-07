require('dotenv').config()
const http = require('http')
const app = require('./src/app')
const connectDB = require('./src/config/db')
const { Server } = require('socket.io')

const PORT = process.env.PORT || 5000

// Initialize MongoDB Connection
connectDB()

// Create HTTP Server
const server = http.createServer(app)

// Initialize Socket.io Server with proper CORS matching Express configuration
const clientOrigin = process.env.NODE_ENV === 'production' 
  ? 'https://yourproductiondomain.com' 
  : 'http://localhost:5173'

const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    methods: ['GET', 'POST'],
    credentials: true
  }
})

// Setup base socket connections
io.on('connection', (socket) => {
  console.log(`Socket Client Connected: ${socket.id}`)

  // Subscribing users to role-specific namespaces/rooms
  socket.on('join_room', (roomName) => {
    socket.join(roomName)
    console.log(`Client ${socket.id} joined room: ${roomName}`)
  })

  // Disconnection monitor
  socket.on('disconnect', () => {
    console.log(`Socket Client Disconnected: ${socket.id}`)
  })
})

// Bind server port
server.listen(PORT, () => {
  console.log(`C.K. Classes server active in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
})
