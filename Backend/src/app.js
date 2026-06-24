import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import tripRoutes from './routes/trips.js';
import chatRoutes from './routes/chat.js';
import emergencyRoutes from './routes/emergency.js';
import profileRoutes from './routes/profile.js';
import { errorHandler } from './middleware/security.js';
import { rateLimiter } from './middleware/security.js';

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api', rateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/profile', profileRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Error handling middleware
app.use(errorHandler);

// Socket.io setup
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join trip room
  socket.on('join-trip', (tripId) => {
    socket.join(`trip-${tripId}`);
    console.log(`User ${socket.id} joined trip ${tripId}`);
  });

  // Leave trip room
  socket.on('leave-trip', (tripId) => {
    socket.leave(`trip-${tripId}`);
    console.log(`User ${socket.id} left trip ${tripId}`);
  });

  // Send message
  socket.on('send-message', (data) => {
    io.to(`trip-${data.tripId}`).emit('new-message', data);
  });

  // Location update
  socket.on('location-update', (data) => {
    io.to(`trip-${data.tripId}`).emit('location-updated', data);
  });

  // SOS alert
  socket.on('sos-alert', (data) => {
    io.to(`trip-${data.tripId}`).emit('sos-triggered', data);
  });

  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(`trip-${data.tripId}`).emit('user-typing', data);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
});

export { io };