import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown, LayoutGrid, List, Eye, Trash2, ShieldAlert, Calendar, CreditCard, User, IndianRupee } from 'lucide-react';

const SCAM_TYPES = [
  'ALL',
  'Fake Collect Request',
  'OLX / Impersonation Scam',
  'Fake Customer Care',
  'Electricity Bill Threat',
  'Phishing / Fake Web Link',
  'SIM Swap / OTP Scam',
  'Fake QR Code',
  'Remote Access App (AnyDesk/TeamViewer)'
];

const STATUS_TYPES = [
  'ALL',
  'Pending Review',
  'Under Investigation',
  'Escalated to CyberCell',
  'Resolved',
  'Rejected'
];

export default function ReportList({ reports, onSelectReport, onDeleteReport, searchFilter, setSearchFilter }) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Format date string
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Filter & Sort Logic
  const filteredReports = reports.filter(report => {
    // Search match
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      const matchQuery = (
        (report.id && report.id.toLowerCase().includes(q)) ||
        (report.reporterName && report.reporterName.toLowerCase().includes(q)) ||
        (report.upiId && report.upiId.toLowerCase().includes(q)) ||
        (report.transactionRef && report.transactionRef.toLowerCase().includes(q)) ||
        (report.paymentApp && report.paymentApp.toLowerCase().includes(q)) ||
        (report.description && report.description.toLowerCase().includes(q))
      );
      if (!matchQuery) return false;
    }

    // Category match
    if (selectedCategory !== 'ALL' && report.incidentType !== selectedCategory) {
      return false;
    }

    // Status match
    if (selectedStatus !== 'ALL' && report.status !== selectedStatus) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'amount_high') return Number(b.amount) - Number(a.amount);
    if (sortBy === 'amount_low') return Number(a.amount) - Number(b.amount);
    return new Date(b.createdAt) - new Date(a.createdAt); // 'newest' default
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending Review':
        return <span className="badge badge-pending">🟡 Pending Review</span>;
      case 'Under Investigation':
        return <span className="badge badge-investigating">🔵 Under Investigation</span>;
      case 'Escalated to CyberCell':
        return <span className="badge badge-escalated">🟣 CyberCell Escalated</span>;
      case 'Resolved':
        return <span className="badge badge-resolved">🟢 Resolved / Refunded</span>;
      case 'Rejected':
        return <span className="badge badge-rejected">🔴 Rejected</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const getSeverityBadge = (severity) => {
    const s = (severity || 'Medium').toLowerCase();
    return <span className={`badge badge-severity-${s}`}>{severity}</span>;
  };

  return (
    <div>
      {/* Controls Bar */}
      <div className="filter-bar">
        {/* Search input */}
        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by Report ID, UPI ID, UTR, Reporter or App..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {/* Incident category dropdown */}
          <select 
            className="form-control" 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="ALL">All Incident Types</option>
            {SCAM_TYPES.filter(t => t !== 'ALL').map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Status dropdown */}
          <select 
            className="form-control" 
            value={selectedStatus} 
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="ALL">All Statuses</option>
            {STATUS_TYPES.filter(s => s !== 'ALL').map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Sort dropdown */}
          <select 
            className="form-control" 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="amount_high">Sort: Loss Amount High → Low</option>
            <option value="amount_low">Sort: Loss Amount Low → High</option>
          </select>

          {/* View switcher */}
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <LayoutGrid size={18} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Reports Count & Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', padding: '0 0.25rem' }}>
        <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          Showing <strong style={{ color: 'white' }}>{filteredReports.length}</strong> of {reports.length} reported incidents
        </span>
        {(searchFilter || selectedCategory !== 'ALL' || selectedStatus !== 'ALL') && (
          <button 
            style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '0.825rem', cursor: 'pointer' }}
            onClick={() => {
              setSearchFilter('');
              setSelectedCategory('ALL');
              setSelectedStatus('ALL');
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredReports.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No Fraud Reports Found</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            No incident matches your current search filters or category parameters.
          </p>
        </div>
      )}

      {/* Grid View Mode */}
      {viewMode === 'grid' && filteredReports.length > 0 && (
        <div className="reports-grid">
          {filteredReports.map(report => (
            <div key={report.id} className="card report-card">
              <div>
                <div className="report-card-header">
                  <div>
                    <div className="report-id">{report.id}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{report.paymentApp}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="report-amount">{formatCurrency(report.amount)}</div>
                    {getSeverityBadge(report.severity)}
                  </div>
                </div>

                <div className="report-card-body">
                  <h4 className="report-title">{report.incidentType}</h4>
                  
                  <div className="report-meta-row">
                    <User size={14} /> <span>{report.reporterName}</span>
                  </div>

                  <div className="report-meta-row">
                    <CreditCard size={14} /> <span className="mono" style={{ color: '#06b6d4' }}>{report.upiId}</span>
                  </div>

                  <div className="report-meta-row">
                    <Calendar size={14} /> <span>{formatDate(report.incidentDate)}</span>
                  </div>

                  <p className="report-description-clamp">
                    {report.description}
                  </p>
                </div>
              </div>

              <div className="report-footer">
                <div>
                  {getStatusBadge(report.status)}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary btn-icon-only"
                    onClick={() => onSelectReport(report)}
                    title="Inspect Full Details"
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="btn btn-danger btn-icon-only"
                    onClick={() => onDeleteReport(report.id)}
                    title="Delete Report"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View Mode */}
      {viewMode === 'table' && filteredReports.length > 0 && (
        <div className="table-responsive">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Reporter</th>
                <th>Payment App</th>
                <th>Fraudster VPA</th>
                <th>Amount</th>
                <th>Incident Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(report => (
                <tr key={report.id}>
                  <td className="mono" style={{ fontWeight: 700, color: '#06b6d4' }}>
                    {report.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{report.reporterName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{report.contactPhone}</div>
                  </td>
                  <td>{report.paymentApp}</td>
                  <td className="mono" style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                    {report.upiId}
                  </td>
                  <td style={{ fontWeight: 700, color: '#fbbf24' }}>
                    {formatCurrency(report.amount)}
                  </td>
                  <td>{report.incidentType}</td>
                  <td>{getStatusBadge(report.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button 
                        className="btn btn-secondary btn-icon-only"
                        onClick={() => onSelectReport(report)}
                        title="View Details"
                      >
                        <Eye size={15} />
                      </button>
                      <button 
                        className="btn btn-danger btn-icon-only"
                        onClick={() => onDeleteReport(report.id)}
                        title="Delete Report"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
