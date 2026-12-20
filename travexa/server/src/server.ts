import 'dotenv/config';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { connectDB, isUsingMemoryDB } from './config/db';
import { seedDatabase } from './seed/seedData';
import app from './app';

const PORT = Number(process.env.PORT || 5001);

const startServer = async () => {
  await connectDB();

  // Auto-seed when running on fresh local/in-memory DB so platform works out of the box
  if (isUsingMemoryDB() || process.env.AUTO_SEED === 'true') {
    await seedDatabase(false);
  } else {
    // Also seed if database is completely empty in development
    if (process.env.NODE_ENV !== 'production') {
      await seedDatabase(false);
    }
  }

  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5174',
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join_support', (roomId: string) => {
      socket.join(roomId);
    });

    socket.on('support_message', (payload: { roomId: string; sender: string; text: string }) => {
      io.to(payload.roomId).emit('support_message', {
        ...payload,
        timestamp: new Date().toISOString(),
      });
    });
  });

  server.listen(PORT, () => {
    console.log(`TRAVEXA API & Socket.IO Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('[Server Boot Failed]', err);
  process.exit(1);
});
