
import { Router } from 'express';

import {
  getT1DashboardSummary,
  getT1DivisionSummary,
  getT1BatchWiseReport,
  exportT1BatchesToExcel,
  exportT1ReportToPDF,
} from '../controllers/t1ReportController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// T1 reporting APIs
router.get('/summary', getT1DashboardSummary);
router.get('/divisions', getT1DivisionSummary);
router.get('/batches', getT1BatchWiseReport);

// T1 exports
router.get('/export/excel', exportT1BatchesToExcel);
router.get('/export/pdf', exportT1ReportToPDF);

export default router;
