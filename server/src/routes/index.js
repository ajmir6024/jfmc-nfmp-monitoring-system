
import { Router } from 'express';

import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import adminRoutes from './adminRoutes.js';
import trainingBatchRoutes from './trainingBatchRoutes.js';
import forestDivisionRoutes from './forestDivisionRoutes.js';
import jfmcRoutes from './jfmcRoutes.js';
import t1ReportRoutes from './t1ReportRoutes.js';
import participantAuthRoutes from './participantAuthRoutes.js';
import documentRoutes from './documentRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/training-batches', trainingBatchRoutes);
router.use('/forest-divisions', forestDivisionRoutes);
router.use('/jfmcs', jfmcRoutes);
router.use('/t1-reports', t1ReportRoutes);
router.use('/participants', participantAuthRoutes);
router.use('/documents', documentRoutes);

export default router;
