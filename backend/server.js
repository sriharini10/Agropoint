/**
 * AgroPoint - Main Server Entry Point
 * Node.js + Express
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const { PORT, FRONTEND_URL } = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { localizationMiddleware } = require('./middleware/localizationMiddleware');

// Import routes
const authRoutes = require('./modules/auth/routes/authRoutes');
const userRoutes = require('./modules/user/routes/userRoutes');
const farmerRoutes = require('./modules/farmer/routes/farmerRoutes');
const consumerRoutes = require('./modules/consumer/routes/consumerRoutes');
const productRoutes = require('./modules/product/routes/productRoutes');
const cartRoutes = require('./modules/cart/routes/cartRoutes');
const orderRoutes = require('./modules/order/routes/orderRoutes');
const equipmentRoutes = require('./modules/equipment/routes/equipmentRoutes');
const resourceRoutes = require('./modules/resource/routes/resourceRoutes');
const networkRoutes = require('./modules/network/routes/networkRoutes');
const chatRoutes = require('./modules/chat/routes/chatRoutes');
const notificationRoutes = require('./modules/notification/routes/notificationRoutes');
const analyticsRoutes = require('./modules/analytics/routes/analyticsRoutes');
const chatbotRoutes = require('./modules/chatbot/routes/chatbotRoutes');
const searchRoutes = require('./modules/search/routes/searchRoutes');
const reviewRoutes = require('./modules/review/routes/reviewRoutes');
const paymentRoutes = require('./modules/payment/routes/paymentRoutes');
const deliveryRoutes = require('./modules/delivery/routes/deliveryRoutes');
const communityRoutes = require('./modules/community/routes/communityRoutes');

const app = express();

// Connect DB
connectDB();

// Middlewares
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(localizationMiddleware);

// Serve frontend static files from both root and /frontend so existing links continue to work.
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));
app.use('/frontend', express.static(frontendPath));

// Open the landing page when visiting the root URL.
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// API Routes
const API = '/api';
app.use(`${API}/auth`, authRoutes);
app.use(`${API}/user`, userRoutes);
app.use(`${API}/farmer`, farmerRoutes);
app.use(`${API}/consumer`, consumerRoutes);
app.use(`${API}/product`, productRoutes);
app.use(`${API}/cart`, cartRoutes);
app.use(`${API}/order`, orderRoutes);
app.use(`${API}/equipment`, equipmentRoutes);
app.use(`${API}/resource`, resourceRoutes);
app.use(`${API}/network`, networkRoutes);
app.use(`${API}/chat`, chatRoutes);
app.use(`${API}/notification`, notificationRoutes);
app.use(`${API}/analytics`, analyticsRoutes);
app.use(`${API}/chatbot`, chatbotRoutes);
app.use(`${API}/search`, searchRoutes);
app.use(`${API}/review`, reviewRoutes);
app.use(`${API}/payment`, paymentRoutes);
app.use(`${API}/delivery`, deliveryRoutes);
app.use(`${API}/community`, communityRoutes);

// Health Check
app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', app: 'AgroPoint', timestamp: new Date() })
);

// 404 Handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global Error Handler
app.use(errorHandler);

// Try a few nearby ports in development so a busy local port does not crash the app.
const startServer = (port, attemptsRemaining = 5) => {
  const server = app.listen(port, () => {
    console.log(`AgroPoint Server running on http://localhost:${port}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && attemptsRemaining > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Retrying on ${nextPort}...`);
      startServer(nextPort, attemptsRemaining - 1);
      return;
    }

    console.error('Failed to start AgroPoint server:', error.message);
    process.exit(1);
  });
};

startServer(Number(PORT));

module.exports = app;
