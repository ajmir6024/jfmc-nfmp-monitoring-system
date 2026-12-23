import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getHealthStatus = asyncHandler(async (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'OK',
    service: 'JFMC Capacity Development Programme Monitoring & Management System API',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      state: DB_STATES[readyState] || 'unknown',
      readyState,
    },
  });
});