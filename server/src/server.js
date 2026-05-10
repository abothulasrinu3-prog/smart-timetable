import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { connectDb } from './db.js';
import { timetableRouter } from './routes/timetable.js';
import { startReminderScheduler } from './services/reminderScheduler.js';

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === config.clientOrigin || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Not allowed by CORS'));
    }
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/timetable', timetableRouter);

app.use((error, req, res, next) => {
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Server error'
  });
});

await connectDb();
startReminderScheduler();

app.listen(config.port, () => {
  console.log(`Server running on http://127.0.0.1:${config.port}`);
});
