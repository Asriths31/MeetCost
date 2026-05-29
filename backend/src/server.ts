import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import meetingRoutes from './routes/meetingRoutes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/meetings', meetingRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' 
  });
});

// Error handling middleware
app.use(errorHandler);

let mongoServer: MongoMemoryServer | null = null;

async function startServer() {
  let mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.log('[Database]: No MONGODB_URI detected. Initializing in-memory MongoDB Server...');
    try {
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log(`[Database]: In-memory MongoDB Server available at: ${mongoUri}`);
    } catch (err) {
      console.error('[Database]: Failed to create in-memory MongoDB Server', err);
      process.exit(1);
    }
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('[Database]: Connected to MongoDB successfully.');
  } catch (err) {
    console.error('[Database]: Failed to connect to MongoDB', err);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`[Server]: Running on port ${PORT}`);
  });
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Server]: SIGTERM received. Shutting down gracefully...');
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
});
