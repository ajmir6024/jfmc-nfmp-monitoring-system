import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
      console.log(`Health check endpoint: http://localhost:${PORT}/api/v1/health`);
    });

    process.on('unhandledRejection', (err) => {
      console.error('UNHANDLED REJECTION! Shutting down...', err.message);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('Server startup aborted because MongoDB is unavailable.');
    process.exit(1);
  }
};

startServer();