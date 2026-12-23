
import mongoose from 'mongoose';

import TrainingBatch from '../models/TrainingBatch.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

const ALLOWED_ROLES = [
  'project_director',
  'administrator',
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

const STATUSES = [
  'Planned',
  'Scheduled',
  'Ongoing',
  'Completed',
  'Verified',
];

/**
 * Check whether the logged-in user can access T1 reports.
 */
function checkReportAccess(req) {
  if (!ALLOWED_ROLES.includes(req.user.role)) {
    throw new ApiError(
      403,
      'You are not authorized to view T1 reports.'
    );
  }
}

/**
 * Build common filters for T1 reports.
 *
 * Supported filters:
 * forestDivision
 * status
 * dateFrom
 * dateTo
 */
function buildBatchFilter(query) {
  const filter = {
    component: 'T1',
  };

  // Forest Division filter
  if (query.forestDivision) {
    if (!mongoose.Types.ObjectId.isValid(query.forestDivision)) {
      throw new ApiError(400, 'Invalid Forest Division ID.');
    }

    filter.forestDivision = new mongoose.Types.ObjectId(
      query.forestDivision
    );
  }

  // Status filter
  if (query.status) {
    if (!STATUSES.includes(query.status)) {
      throw new ApiError(400, 'Invalid batch status filter.');
    }

    filter.status = query.status;
  }

  // Date range filter
  if (query.dateFrom || query.dateTo) {
    filter.startDate = {};

    if (query.dateFrom) {
      const from = new Date(query.dateFrom);

      if (Number.isNaN(from.getTime())) {
        throw new ApiError(400, 'Invalid dateFrom value.');
      }

      filter.startDate.$gte = from;
    }

    if (query.dateTo) {
      const to = new Date(query.dateTo);

      if (Number.isNaN(to.getTime())) {
        throw new ApiError(400, 'Invalid dateTo value.');
      }

      // Include the complete day for YYYY-MM-DD input.
      if (/^\d{4}-\d{2}-\d{2}$/.test(query.dateTo)) {
        to.setUTCHours(23, 59, 59, 999);
      }

      filter.startDate.$lte = to;
    }
  }

  return filter;
}

/**
 * Calculate attendance and women participation percentages.
 */
function percentageFields() {
  return {
    attendancePercentage: {
      $round: [
        {
          $cond: [
            { $gt: ['$registeredParticipants', 0] },
            {
              $multiply: [
                {
                  $divide: [
                    '$actualAttendance',
                    '$registeredParticipants',
                  ],
                },
                100,
              ],
            },
            0,
          ],
        },
        2,
      ],
    },

    womenParticipationPercentage: {
      $round: [
        {
          $cond: [
            { $gt: ['$actualAttendance', 0] },
            {
              $multiply: [
                {
                  $divide: [
                    '$womenParticipation',
                    '$actualAttendance',
                  ],
                },
                100,
              ],
            },
            0,
          ],
        },
        2,
      ],
    },
  };
}

/**
 * GET /api/v1/t1-reports/summary
 *
 * T1 dashboard summary and overall training statistics.
 */
export const getT1DashboardSummary = asyncHandler(
  async (req, res) => {
    checkReportAccess(req);

    const filter = buildBatchFilter(req.query);

    const [summary] = await TrainingBatch.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: null,

          totalBatches: {
            $sum: 1,
          },

          registeredParticipants: {
            $sum: '$attendance.registeredParticipants',
          },

          actualAttendance: {
            $sum: '$attendance.actualAttendance',
          },

          womenParticipation: {
            $sum: '$attendance.womenParticipation',
          },

          jfmcMemberParticipation: {
            $sum: '$attendance.jfmcMemberParticipation',
          },

          averageLearningScore: {
            $avg: '$assessment.learningAssessmentScore',
          },

          averageTrainerEvaluation: {
            $avg: '$assessment.trainerEvaluationScore',
          },
        },
      },
      {
        $project: {
          _id: 0,

          totalBatches: 1,
          registeredParticipants: 1,
          actualAttendance: 1,
          womenParticipation: 1,
          jfmcMemberParticipation: 1,

          averageLearningScore: {
            $round: [
              {
                $ifNull: ['$averageLearningScore', 0],
              },
              2,
            ],
          },

          averageTrainerEvaluation: {
            $round: [
              {
                $ifNull: ['$averageTrainerEvaluation', 0],
              },
              2,
            ],
          },

          ...percentageFields(),
        },
      },
    ]);

    // Status-wise batch counts
    const statusCounts = await TrainingBatch.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: '$status',
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const counts = Object.fromEntries(
      statusCounts.map((item) => [
        item._id,
        item.count,
      ])
    );

    const statuses = Object.fromEntries(
      STATUSES.map((status) => [
        status,
        counts[status] || 0,
      ])
    );

    // Default response when no batches are found
    const defaultSummary = {
      totalBatches: 0,
      registeredParticipants: 0,
      actualAttendance: 0,
      womenParticipation: 0,
      jfmcMemberParticipation: 0,
      averageLearningScore: 0,
      averageTrainerEvaluation: 0,
      attendancePercentage: 0,
      womenParticipationPercentage: 0,
    };

    res.status(200).json({
      success: true,
      message: 'T1 dashboard summary retrieved successfully.',
      data: {
        summary: summary || defaultSummary,
        statusCounts: statuses,
      },
    });
  }
);

/**
 * GET /api/v1/t1-reports/divisions
 *
 * Forest Division-wise T1 training progress.
 */
export const getT1DivisionSummary = asyncHandler(
  async (req, res) => {
    checkReportAccess(req);

    const filter = buildBatchFilter(req.query);

    const divisions = await TrainingBatch.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: '$forestDivision',

          forestDivisionName: {
            $first: '$forestDivisionName',
          },

          totalBatches: {
            $sum: 1,
          },

          completedBatches: {
            $sum: {
              $cond: [
                {
                  $in: [
                    '$status',
                    ['Completed', 'Verified'],
                  ],
                },
                1,
                0,
              ],
            },
          },

          verifiedBatches: {
            $sum: {
              $cond: [
                {
                  $eq: ['$status', 'Verified'],
                },
                1,
                0,
              ],
            },
          },

          registeredParticipants: {
            $sum: '$attendance.registeredParticipants',
          },

          actualAttendance: {
            $sum: '$attendance.actualAttendance',
          },

          womenParticipation: {
            $sum: '$attendance.womenParticipation',
          },
        },
      },
      {
        $sort: {
          forestDivisionName: 1,
        },
      },
      {
        $project: {
          _id: 0,

          forestDivision: '$_id',
          forestDivisionName: 1,

          totalBatches: 1,
          completedBatches: 1,
          verifiedBatches: 1,

          registeredParticipants: 1,
          actualAttendance: 1,
          womenParticipation: 1,

          ...percentageFields(),
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: 'T1 division-wise report retrieved successfully.',
      data: {
        divisions,
      },
    });
  }
);


/**
 * GET /api/v1/t1-reports/batches
 *
 * Detailed, paginated T1 batch-wise report.
 */
export const getT1BatchWiseReport = asyncHandler(
  async (req, res) => {
    checkReportAccess(req);

    const filter = buildBatchFilter(req.query);

    // Pagination
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // Fetch batch records
    const [batches, totalRecords] = await Promise.all([
      TrainingBatch.find(filter)
        .select(
          [
            'batchCode',
            'title',
            'component',
            'forestDivision',
            'forestDivisionName',
            'jfmc',
            'jfmcName',
            'startDate',
            'endDate',
            'venue',
            'status',
            'attendance',
            'assessment',
            'verificationRemarks',
            'verifiedAt',
          ].join(' ')
        )
        .sort({ startDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      TrainingBatch.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    res.status(200).json({
      success: true,
      message: 'T1 batch-wise report retrieved successfully.',
      data: {
        batches,
        pagination: {
          currentPage: page,
          pageSize: limit,
          totalRecords,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    });
  }
);


/**
 * GET /api/v1/t1-reports/export/excel
 *
 * Export filtered T1 batch reports to Excel.
 */
export const exportT1BatchesToExcel = asyncHandler(
  async (req, res) => {
    checkReportAccess(req);

    const filter = buildBatchFilter(req.query);

    // Fetch all matching T1 batches
    const batches = await TrainingBatch.find(filter)
      .select(
        [
          'batchCode',
          'title',
          'forestDivisionName',
          'jfmcName',
          'startDate',
          'endDate',
          'venue',
          'status',
          'attendance',
          'assessment',
          'verificationRemarks',
          'verifiedAt',
        ].join(' ')
      )
      .sort({ startDate: 1, batchCode: 1 })
      .lean();

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'JFMC NFMP Monitoring System';
    workbook.subject = 'T1 Training Batch Report';
    workbook.title = 'T1 Batch-wise Training Report';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('T1 Batch Report');

    worksheet.columns = [
      { header: 'Batch Code', key: 'batchCode', width: 16 },
      { header: 'Training Title', key: 'title', width: 35 },
      { header: 'Forest Division', key: 'forestDivision', width: 25 },
      { header: 'JFMC', key: 'jfmc', width: 25 },
      { header: 'Start Date', key: 'startDate', width: 15 },
      { header: 'End Date', key: 'endDate', width: 15 },
      { header: 'Venue', key: 'venue', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      {
        header: 'Registered Participants',
        key: 'registeredParticipants',
        width: 22,
      },
      {
        header: 'Actual Attendance',
        key: 'actualAttendance',
        width: 20,
      },
      {
        header: 'Women Participation',
        key: 'womenParticipation',
        width: 20,
      },
      {
        header: 'JFMC Member Participation',
        key: 'jfmcMemberParticipation',
        width: 25,
      },
      {
        header: 'Attendance Percentage',
        key: 'attendancePercentage',
        width: 22,
      },
      {
        header: 'Women Participation Percentage',
        key: 'womenParticipationPercentage',
        width: 30,
      },
      {
        header: 'Learning Assessment Score',
        key: 'learningAssessmentScore',
        width: 25,
      },
      {
        header: 'Learning Assessment Notes',
        key: 'learningAssessmentNotes',
        width: 40,
      },
      {
        header: 'Trainer Evaluation Score',
        key: 'trainerEvaluationScore',
        width: 25,
      },
      {
        header: 'Trainer Evaluation Notes',
        key: 'trainerEvaluationNotes',
        width: 40,
      },
      {
        header: 'Verification Remarks',
        key: 'verificationRemarks',
        width: 40,
      },
      {
        header: 'Verified At',
        key: 'verifiedAt',
        width: 22,
      },
    ];

    // Add batch records
    for (const batch of batches) {
      const attendance = batch.attendance || {};
      const assessment = batch.assessment || {};

      const registered = attendance.registeredParticipants || 0;
      const actual = attendance.actualAttendance || 0;
      const women = attendance.womenParticipation || 0;

      const attendancePercentage =
        registered > 0
          ? Number(((actual / registered) * 100).toFixed(2))
          : 0;

      const womenParticipationPercentage =
        actual > 0
          ? Number(((women / actual) * 100).toFixed(2))
          : 0;

      worksheet.addRow({
        batchCode: batch.batchCode || '',
        title: batch.title || '',
        forestDivision: batch.forestDivisionName || '',
        jfmc: batch.jfmcName || '',

        startDate: batch.startDate
          ? new Date(batch.startDate).toISOString().slice(0, 10)
          : '',

        endDate: batch.endDate
          ? new Date(batch.endDate).toISOString().slice(0, 10)
          : '',

        venue: batch.venue || '',
        status: batch.status || '',

        registeredParticipants: registered,
        actualAttendance: actual,
        womenParticipation: women,

        jfmcMemberParticipation:
          attendance.jfmcMemberParticipation || 0,

        attendancePercentage,
        womenParticipationPercentage,

        learningAssessmentScore:
          assessment.learningAssessmentScore ?? '',

        learningAssessmentNotes:
          assessment.learningAssessmentNotes || '',

        trainerEvaluationScore:
          assessment.trainerEvaluationScore ?? '',

        trainerEvaluationNotes:
          assessment.trainerEvaluationNotes || '',

        verificationRemarks:
          batch.verificationRemarks || '',

        verifiedAt: batch.verifiedAt
          ? new Date(batch.verifiedAt).toISOString()
          : '',
      });
    }

    // Style the heading row
    const headerRow = worksheet.getRow(1);

    headerRow.font = {
      bold: true,
      color: { argb: 'FFFFFFFF' },
      size: 11,
    };

    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF14532D' },
    };

    headerRow.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: true,
    };

    headerRow.height = 35;

    // Add borders and alignment
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        };

        if (rowNumber > 1) {
          cell.alignment = {
            vertical: 'middle',
            wrapText: true,
          };
        }
      });
    });

    worksheet.views = [
      { state: 'frozen', ySplit: 1 },
    ];

    worksheet.autoFilter = {
      from: 'A1',
      to: 'T1',
    };

    // Generate Excel file
    const buffer = await workbook.xlsx.writeBuffer();

    const fileName = `T1_Batch_Report_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`
    );

    res.setHeader('Content-Length', buffer.length);

    res.status(200).send(Buffer.from(buffer));
  }
);


/**
 * GET /api/v1/t1-reports/export/pdf
 *
 * Export T1 summary, division-wise and batch-wise
 * reports as a PDF document.
 */
export const exportT1ReportToPDF = asyncHandler(
  async (req, res) => {
    checkReportAccess(req);

    const filter = buildBatchFilter(req.query);

    // Fetch matching batches
    const batches = await TrainingBatch.find(filter)
      .select(
        [
          'batchCode',
          'title',
          'forestDivisionName',
          'jfmcName',
          'startDate',
          'endDate',
          'venue',
          'status',
          'attendance',
          'assessment',
          'verificationRemarks',
          'verifiedAt',
        ].join(' ')
      )
      .sort({ startDate: 1, batchCode: 1 })
      .lean();

    // Overall summary
    const [summary] = await TrainingBatch.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          registeredParticipants: {
            $sum: '$attendance.registeredParticipants',
          },
          actualAttendance: {
            $sum: '$attendance.actualAttendance',
          },
          womenParticipation: {
            $sum: '$attendance.womenParticipation',
          },
          jfmcMemberParticipation: {
            $sum: '$attendance.jfmcMemberParticipation',
          },
          averageLearningScore: {
            $avg: '$assessment.learningAssessmentScore',
          },
          averageTrainerEvaluation: {
            $avg: '$assessment.trainerEvaluationScore',
          },
        },
      },
    ]);

    const stats = summary || {
      totalBatches: 0,
      registeredParticipants: 0,
      actualAttendance: 0,
      womenParticipation: 0,
      jfmcMemberParticipation: 0,
      averageLearningScore: 0,
      averageTrainerEvaluation: 0,
    };

    const attendancePercentage =
      stats.registeredParticipants > 0
        ? (
            (stats.actualAttendance /
              stats.registeredParticipants) *
            100
          ).toFixed(2)
        : '0.00';

    const womenParticipationPercentage =
      stats.actualAttendance > 0
        ? (
            (stats.womenParticipation /
              stats.actualAttendance) *
            100
          ).toFixed(2)
        : '0.00';

    // Division-wise summary
    const divisions = await TrainingBatch.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$forestDivision',
          name: { $first: '$forestDivisionName' },
          totalBatches: { $sum: 1 },
          completedBatches: {
            $sum: {
              $cond: [
                {
                  $in: [
                    '$status',
                    ['Completed', 'Verified'],
                  ],
                },
                1,
                0,
              ],
            },
          },
          verifiedBatches: {
            $sum: {
              $cond: [
                { $eq: ['$status', 'Verified'] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { name: 1 } },
    ]);

    // Create PDF document
    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: 45,
        bottom: 45,
        left: 45,
        right: 45,
      },
      bufferPages: true,
      info: {
        Title: 'T1 Training Programme Report',
        Author: 'JFMC NFMP Monitoring System',
        Subject: 'T1 Training Monitoring Report',
      },
    });

    const fileName = `T1_Training_Report_${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`
    );

    doc.pipe(res);

    const pageWidth =
      doc.page.width -
      doc.page.margins.left -
      doc.page.margins.right;

    // Helper: add page when space is insufficient
    const ensureSpace = (height = 70) => {
      if (doc.y + height > doc.page.height - 55) {
        doc.addPage();
      }
    };

    // Helper: section heading
    const sectionHeading = (heading) => {
      ensureSpace(45);

      doc.moveDown(0.8);
      doc
        .font('Helvetica-Bold')
        .fontSize(13)
        .fillColor('#14532D')
        .text(heading);

      doc.moveDown(0.4);

      doc
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(
          doc.page.width - doc.page.margins.right,
          doc.y
        )
        .strokeColor('#14532D')
        .lineWidth(1)
        .stroke();

      doc.moveDown(0.5);
      doc.fillColor('#222222');
    };

    // Helper: report field
    const reportField = (label, value) => {
      ensureSpace(25);

      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor('#374151')
        .text(`${label}: `, {
          continued: true,
        });

      doc
        .font('Helvetica')
        .fillColor('#111827')
        .text(String(value ?? 'Not available'));

      doc.moveDown(0.25);
    };

    // Helper: date formatting
    const formatDate = (date) => {
      if (!date) return 'Not available';

      return new Date(date).toISOString().slice(0, 10);
    };

    // Cover / heading
    doc
      .font('Helvetica-Bold')
      .fontSize(20)
      .fillColor('#14532D')
      .text('JFMC CAPACITY DEVELOPMENT PROGRAMME', {
        align: 'center',
      });

    doc.moveDown(0.4);

    doc
      .fontSize(16)
      .text('T1 TRAINING MONITORING REPORT', {
        align: 'center',
      });

    doc.moveDown(0.5);

    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#555555')
      .text('NFMP Nagaland', {
        align: 'center',
      });

    doc.text(
      `Report Generated: ${new Date().toLocaleString('en-IN')}`,
      { align: 'center' }
    );

    doc.moveDown(1.5);

    // Programme summary
    sectionHeading('1. Programme Summary');

    reportField('Total Training Batches', stats.totalBatches);
    reportField(
      'Registered Participants',
      stats.registeredParticipants
    );
    reportField(
      'Actual Attendance',
      stats.actualAttendance
    );
    reportField(
      'Women Participation',
      stats.womenParticipation
    );
    reportField(
      'JFMC Member Participation',
      stats.jfmcMemberParticipation
    );
    reportField(
      'Attendance Percentage',
      `${attendancePercentage}%`
    );
    reportField(
      'Women Participation Percentage',
      `${womenParticipationPercentage}%`
    );
    reportField(
      'Average Learning Assessment Score',
      Number(stats.averageLearningScore || 0).toFixed(2)
    );
    reportField(
      'Average Trainer Evaluation Score',
      Number(stats.averageTrainerEvaluation || 0).toFixed(2)
    );

    // Division-wise summary
    sectionHeading('2. Forest Division-wise Progress');

    if (divisions.length === 0) {
      doc
        .font('Helvetica')
        .fontSize(9)
        .text('No Forest Division records found.');
    }

    for (const division of divisions) {
      ensureSpace(75);

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#14532D')
        .text(division.name || 'Unnamed Forest Division');

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#222222');

      doc.text(
        `Total Batches: ${division.totalBatches}`
      );

      doc.text(
        `Completed Batches: ${division.completedBatches}`
      );

      doc.text(
        `Verified Batches: ${division.verifiedBatches}`
      );

      doc.moveDown(0.5);
    }

    // Batch-wise details
    sectionHeading('3. Batch-wise Training Details');

    if (batches.length === 0) {
      doc
        .font('Helvetica')
        .fontSize(9)
        .text('No training batches found.');
    }

    for (let index = 0; index < batches.length; index++) {
      const batch = batches[index];

      ensureSpace(190);

      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#14532D')
        .text(
          `${index + 1}. ${batch.batchCode || 'N/A'}`
        );

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#222222');

      doc.text(`Title: ${batch.title || 'N/A'}`);
      doc.text(
        `Forest Division: ${batch.forestDivisionName || 'N/A'}`
      );
      doc.text(`JFMC: ${batch.jfmcName || 'N/A'}`);
      doc.text(
        `Start Date: ${formatDate(batch.startDate)}`
      );
      doc.text(
        `End Date: ${formatDate(batch.endDate)}`
      );
      doc.text(`Venue: ${batch.venue || 'N/A'}`);
      doc.text(`Status: ${batch.status || 'N/A'}`);

      const attendance = batch.attendance || {};
      const assessment = batch.assessment || {};

      doc.moveDown(0.3);

      doc.font('Helvetica-Bold').text('Attendance Details');

      doc.font('Helvetica');
      doc.text(
        `Registered: ${attendance.registeredParticipants ?? 0}`
      );
      doc.text(
        `Actual Attendance: ${attendance.actualAttendance ?? 0}`
      );
      doc.text(
        `Women Participation: ${attendance.womenParticipation ?? 0}`
      );
      doc.text(
        `JFMC Member Participation: ${attendance.jfmcMemberParticipation ?? 0}`
      );

      doc.moveDown(0.3);

      doc.font('Helvetica-Bold').text('Assessment Details');

      doc.font('Helvetica');
      doc.text(
        `Learning Assessment Score: ${
          assessment.learningAssessmentScore ?? 'N/A'
        }`
      );
      doc.text(
        `Trainer Evaluation Score: ${
          assessment.trainerEvaluationScore ?? 'N/A'
        }`
      );

      if (assessment.learningAssessmentNotes) {
        doc.text(
          `Learning Notes: ${assessment.learningAssessmentNotes}`
        );
      }

      if (assessment.trainerEvaluationNotes) {
        doc.text(
          `Trainer Notes: ${assessment.trainerEvaluationNotes}`
        );
      }

      doc.moveDown(0.3);

      doc.font('Helvetica-Bold').text('Verification Details');

      doc.font('Helvetica');
      doc.text(
        `Verified At: ${formatDate(batch.verifiedAt)}`
      );
      doc.text(
        `Verification Remarks: ${
          batch.verificationRemarks || 'N/A'
        }`,
        {
          width: pageWidth,
        }
      );

      doc.moveDown(0.7);

      doc
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(
          doc.page.width - doc.page.margins.right,
          doc.y
        )
        .strokeColor('#D1D5DB')
        .lineWidth(0.5)
        .stroke();

      doc.moveDown(0.5);
    }

    // Footer and page numbers
    const pages = doc.bufferedPageRange();

    for (
      let pageIndex = pages.start;
      pageIndex < pages.start + pages.count;
      pageIndex++
    ) {
      doc.switchToPage(pageIndex);

      const footerY = doc.page.height - 30;

      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#666666')
        .text(
          'JFMC Capacity Development Programme | NFMP Nagaland',
          doc.page.margins.left,
          footerY,
          {
            width: pageWidth,
            align: 'center',
          }
        );

      doc.text(
        `Page ${pageIndex + 1} of ${pages.count}`,
        doc.page.margins.left,
        footerY + 10,
        {
          width: pageWidth,
          align: 'center',
        }
      );
    }

    doc.end();
  }
);
