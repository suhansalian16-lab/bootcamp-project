const { readReports, writeReports } = require('../utils/storage');

/**
 * Generate a clean reference code for fraud reports (e.g. RPT-2026-4829)
 */
function generateReportId() {
  const year = new Date().getFullYear();
  const random4 = Math.floor(1000 + Math.random() * 9000);
  return `RPT-${year}-${random4}`;
}

/**
 * GET /api/reports
 * Fetch reports with filtering, searching, and sorting
 */
exports.getAllReports = async (req, res) => {
  try {
    let reports = await readReports();
    const { q, incidentType, status, severity, sortBy } = req.query;

    // Search filter
    if (q && q.trim()) {
      const term = q.trim().toLowerCase();
      reports = reports.filter(r => 
        (r.id && r.id.toLowerCase().includes(term)) ||
        (r.reporterName && r.reporterName.toLowerCase().includes(term)) ||
        (r.upiId && r.upiId.toLowerCase().includes(term)) ||
        (r.transactionRef && r.transactionRef.toLowerCase().includes(term)) ||
        (r.paymentApp && r.paymentApp.toLowerCase().includes(term)) ||
        (r.description && r.description.toLowerCase().includes(term)) ||
        (r.fraudsterDetails && r.fraudsterDetails.toLowerCase().includes(term))
      );
    }

    // Filter by incident type
    if (incidentType && incidentType !== 'ALL') {
      reports = reports.filter(r => r.incidentType === incidentType);
    }

    // Filter by status
    if (status && status !== 'ALL') {
      reports = reports.filter(r => r.status === status);
    }

    // Filter by severity
    if (severity && severity !== 'ALL') {
      reports = reports.filter(r => r.severity === severity);
    }

    // Sorting
    switch (sortBy) {
      case 'oldest':
        reports.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'amount_high':
        reports.sort((a, b) => Number(b.amount) - Number(a.amount));
        break;
      case 'amount_low':
        reports.sort((a, b) => Number(a.amount) - Number(b.amount));
        break;
      case 'newest':
      default:
        reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while retrieving reports.'
    });
  }
};

/**
 * GET /api/reports/:id
 * Retrieve a specific report by ID
 */
exports.getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    const reports = await readReports();
    const report = reports.find(r => r.id.toLowerCase() === id.toLowerCase());

    if (!report) {
      return res.status(404).json({
        success: false,
        message: `Report with ID '${id}' was not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Error fetching single report:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching report details.'
    });
  }
};

/**
 * POST /api/reports
 * Submit a new fraud report
 */
exports.createReport = async (req, res) => {
  try {
    const reports = await readReports();
    const {
      reporterName,
      contactEmail,
      contactPhone,
      incidentDate,
      paymentApp,
      upiId,
      transactionRef,
      amount,
      incidentType,
      description,
      evidenceUrl,
      fraudsterDetails,
      severity
    } = req.body;

    const numAmount = parseFloat(amount);
    
    // Determine default severity based on amount if not explicitly provided
    let calculatedSeverity = severity;
    if (!calculatedSeverity) {
      if (numAmount >= 25000) calculatedSeverity = 'Critical';
      else if (numAmount >= 10000) calculatedSeverity = 'High';
      else if (numAmount >= 3000) calculatedSeverity = 'Medium';
      else calculatedSeverity = 'Low';
    }

    const newReport = {
      id: generateReportId(),
      reporterName: reporterName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      incidentDate: new Date(incidentDate).toISOString(),
      paymentApp: paymentApp.trim(),
      upiId: upiId.trim(),
      transactionRef: transactionRef ? transactionRef.trim() : 'N/A',
      amount: numAmount,
      incidentType: incidentType.trim(),
      status: 'Pending Review',
      severity: calculatedSeverity,
      description: description.trim(),
      evidenceUrl: evidenceUrl ? evidenceUrl.trim() : '',
      fraudsterDetails: fraudsterDetails ? fraudsterDetails.trim() : 'None provided',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      investigatorNotes: [
        {
          timestamp: new Date().toISOString(),
          note: 'Report submitted successfully. Initial fraud ticket created.'
        }
      ]
    };

    reports.unshift(newReport); // Add to beginning of array
    await writeReports(reports);

    return res.status(201).json({
      success: true,
      message: 'Fraud incident report submitted successfully.',
      data: newReport
    });
  } catch (error) {
    console.error('Error creating report:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while submitting report.'
    });
  }
};

/**
 * PUT /api/reports/:id
 * Update status, details, or investigator notes of a report
 */
exports.updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const reports = await readReports();
    const reportIndex = reports.findIndex(r => r.id.toLowerCase() === id.toLowerCase());

    if (reportIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `Report with ID '${id}' not found.`
      });
    }

    const currentReport = reports[reportIndex];
    const { status, severity, newInvestigatorNote, description, fraudsterDetails } = req.body;

    // Update status if provided
    if (status && status !== currentReport.status) {
      currentReport.status = status;
    }

    // Update severity if provided
    if (severity) {
      currentReport.severity = severity;
    }

    if (description) {
      currentReport.description = description.trim();
    }

    if (fraudsterDetails !== undefined) {
      currentReport.fraudsterDetails = fraudsterDetails.trim();
    }

    // Append new investigator note if provided
    if (newInvestigatorNote && newInvestigatorNote.trim()) {
      if (!currentReport.investigatorNotes) {
        currentReport.investigatorNotes = [];
      }
      currentReport.investigatorNotes.push({
        timestamp: new Date().toISOString(),
        note: newInvestigatorNote.trim()
      });
    }

    currentReport.updatedAt = new Date().toISOString();
    reports[reportIndex] = currentReport;

    await writeReports(reports);

    return res.status(200).json({
      success: true,
      message: `Report ${id} updated successfully.`,
      data: currentReport
    });
  } catch (error) {
    console.error('Error updating report:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating report.'
    });
  }
};

/**
 * DELETE /api/reports/:id
 * Remove a report
 */
exports.deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    let reports = await readReports();
    const initialLength = reports.length;

    reports = reports.filter(r => r.id.toLowerCase() !== id.toLowerCase());

    if (reports.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: `Report with ID '${id}' not found.`
      });
    }

    await writeReports(reports);

    return res.status(200).json({
      success: true,
      message: `Report ${id} deleted successfully.`
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting report.'
    });
  }
};

/**
 * GET /api/stats
 * Aggregate metrics and analytics on reported fraud
 */
exports.getStats = async (req, res) => {
  try {
    const reports = await readReports();

    const totalReports = reports.length;
    const totalAmountLost = reports.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
    const escalatedCount = reports.filter(r => r.status === 'Escalated to CyberCell').length;
    const investigatingCount = reports.filter(r => r.status === 'Under Investigation').length;
    const pendingCount = reports.filter(r => r.status === 'Pending Review').length;

    const resolutionRate = totalReports > 0 ? ((resolvedCount / totalReports) * 100).toFixed(1) : 0;

    // Breakdown by incident type
    const byIncidentType = {};
    reports.forEach(r => {
      const type = r.incidentType || 'Other';
      byIncidentType[type] = (byIncidentType[type] || 0) + 1;
    });

    // Breakdown by payment app
    const byPaymentApp = {};
    reports.forEach(r => {
      const app = r.paymentApp || 'Other';
      byPaymentApp[app] = (byPaymentApp[app] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      data: {
        totalReports,
        totalAmountLost,
        resolvedCount,
        escalatedCount,
        investigatingCount,
        pendingCount,
        resolutionRate: Number(resolutionRate),
        byIncidentType,
        byPaymentApp
      }
    });
  } catch (error) {
    console.error('Error computing stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while computing fraud analytics.'
    });
  }
};
