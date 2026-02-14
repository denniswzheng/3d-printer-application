import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import printerRoutes from './routes/printer.js';
import jobRoutes from './routes/job.js';
import bidRoutes from './routes/bid.js';
import messageRoutes from './routes/message.js';
import uploadRoutes from './routes/upload.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/printers', printerRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/bids', bidRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/upload', uploadRoutes);

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Error handler
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`API server running on port ${env.PORT}`);
});

export default app;
