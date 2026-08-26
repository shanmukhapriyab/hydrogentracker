require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const productionRoutes = require('./routes/productionRoutes');
const storageRoutes = require('./routes/storageRoutes');
const shipmentRoutes = require('./routes/shipmentRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const customerRoutes = require('./routes/customerRoutes');
const forecastRoutes = require('./routes/forecastRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH']
  }
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

connectDB();

// routes that need access to `io` (to emit live updates) are wired as functions
app.use('/api/auth', authRoutes);
app.use('/api/production', productionRoutes(io));
app.use('/api/storage', storageRoutes(io));
app.use('/api/shipments', shipmentRoutes(io));
app.use('/api/deliveries', deliveryRoutes());
app.use('/api/customers', customerRoutes());
app.use('/api/forecast', forecastRoutes());

app.get('/', (req, res) => {
  res.json({ status: 'Hydrogen Tracker API is running' });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
