import express from 'express'; // reload index for env variables change
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { config } from './config/config';
import { connectDB } from './config/db';

// Import Routes
import authRoutes from './routes/authRoutes';
import academicRoutes from './routes/academicRoutes';
import assignmentRoutes from './routes/assignmentRoutes';
import noticeRoutes from './routes/noticeRoutes';
import forumRoutes from './routes/forumRoutes';
import chatRoutes from './routes/chatRoutes';
import notesRoutes from './routes/notesRoutes';
import placementRoutes from './routes/placementRoutes';
import generalRoutes from './routes/generalRoutes';
import aiRoutes from './routes/aiRoutes';
import quizRoutes from './routes/quizRoutes';

import { initCronJobs } from './services/cronService';

// Connect Database
connectDB();
initCronJobs();

const app = express();
const server = http.createServer(app);

// Socket.io Server Setup
const io = new Server(server, {
  cors: {
    origin: '*', // Permit all connection origins for testing flexibility
    methods: ['GET', 'POST']
  }
});

// Basic Middlewares
app.use(helmet({
  contentSecurityPolicy: false // Allow dynamic loading of CDNs and scripts in development
}));
app.use(cors({
  origin: (origin, callback) => {
    callback(null, true);
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom Cookie Parser Middleware
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie || '';
  const cookies: { [key: string]: string } = {};
  cookieHeader.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    if (parts.length === 2) {
      cookies[parts[0].trim()] = parts[1].trim();
    }
  });
  (req as any).cookies = cookies;
  next();
});

// Mongo NoSQL Sanitization Middleware
app.use((req, res, next) => {
  const sanitize = (obj: any) => {
    if (obj instanceof Object) {
      for (const key in obj) {
        if (key.startsWith('$') || key.includes('.')) {
          delete obj[key];
        } else {
          sanitize(obj[key]);
        }
      }
    }
  };
  sanitize(req.body);
  sanitize(req.query);
  sanitize(req.params);
  next();
});

// Rate Limiting to prevent brute-force (max 200 requests per 15 minutes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api/', limiter);

// Bind Route Routes
app.use('/api/auth', authRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/general', generalRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/quizzes', quizRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'AIPowered CampusConnector Backend is running smoothly' });
});

// Socket Event Handlers
io.on('connection', (socket) => {
  console.log(`Socket client connected: ${socket.id}`);

  // Join designated Chat Room
  socket.on('join_room', (chatId) => {
    socket.join(chatId);
    console.log(`Socket ${socket.id} joined room: ${chatId}`);
  });

  // Real-time Chat message broadcasting
  socket.on('send_message', (data) => {
    // data: { chatId, senderId, text, fileUrl, fileType, senderName }
    socket.to(data.chatId).emit('receive_message', data);
  });

  // Typing Indicator Broadcasting
  socket.on('typing', (data) => {
    // data: { chatId, senderName, isTyping }
    socket.to(data.chatId).emit('user_typing', data);
  });

  socket.on('disconnect', () => {
    console.log(`Socket client disconnected: ${socket.id}`);
  });
});

// Startup Server
const PORT = config.port;
server.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` AIPowered CampusConnector server listening on PORT ${PORT}`);
  console.log(` Mode: Development`);
  console.log(`=========================================`);
});
