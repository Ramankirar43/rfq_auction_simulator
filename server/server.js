require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const authRoutes = require('./routes/authRoutes');
const rfqRoutes = require('./routes/rfqRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { setupAuctionSocket } = require('./sockets/auctionSocket');
const { refreshStatuses } = require('./services/rfqService');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use('/api', authRoutes);
app.use('/api', rfqRoutes);
app.use('/api', adminRoutes);
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || '*' } });
setupAuctionSocket(io);
app.set('io', io);
setInterval(async () => {
  const changed = await refreshStatuses();
  if (changed.length) {
    io.emit('rfq_updated');
    changed.forEach((entry) => io.to('auction_' + entry.id).emit('auction_closed', entry));
  }
}, 5000);

const port = process.env.PORT || 5000;
server.listen(port, () => console.log('Server running on port ' + port));
