import React, { useState } from 'react';
import { X, ShieldAlert, User, Phone, Mail, Calendar, CreditCard, IndianRupee, FileText, Clock, Plus, ExternalLink, Printer, Copy, Check } from 'lucide-react';

export default function ReportDetailModal({ report, onClose, onUpdateReport, onDeleteReport, addToast }) {
  if (!report) return null;

  const [status, setStatus] = useState(report.status || 'Pending Review');
  const [severity, setSeverity] = useState(report.severity || 'High');
  const [newNote, setNewNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-IN', {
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

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/reports/${report.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          severity,
          newInvestigatorNote: newNote.trim()
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        addToast(`Report ${report.id} updated successfully!`, 'success');
        setNewNote('');
        if (onUpdateReport) onUpdateReport(result.data);
      } else {
        addToast(result.message || 'Failed to update report.', 'error');
      }
    } catch (err) {
      console.error('Error updating report:', err);
      addToast('Error communicating with server.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCopySummary = () => {
    const summaryText = `[CYBER FRAUD COMPLAINT TICKET]
Ticket ID: ${report.id}
Reporter: ${report.reporterName} (${report.contactPhone})
App: ${report.paymentApp}
Fraudster UPI VPA: ${report.upiId}
UTR Reference: ${report.transactionRef}
Amount Lost: ₹${report.amount}
Status: ${report.status}
Category: ${report.incidentType}
Description: ${report.description}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    addToast('Incident summary copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="mono" style={{ fontSize: '1.2rem', fontWeight: 700, color: '#06b6d4' }}>
                {report.id}
              </span>
              <span className={`badge badge-severity-${(report.severity || 'Medium').toLowerCase()}`}>
                {report.severity || 'High'} Severity
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
              Submitted on {formatDate(report.createdAt)}
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button 
              className="btn btn-secondary btn-icon-only" 
              onClick={handleCopySummary}
              title="Copy Case Brief"
            >
              {copied ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
            </button>
            <button 
              className="btn btn-secondary btn-icon-only" 
              onClick={handlePrint}
              title="Print Official Ticket"
            >
              <Printer size={16} />
            </button>
            <button 
              className="btn btn-secondary btn-icon-only" 
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Key Metric Banner */}
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-bright)',
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between',
            marginBottom: '1.5rem'
          }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Total Claimed Loss
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fbbf24', fontFamily: 'var(--font-heading)' }}>
                {formatCurrency(report.amount)}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Current State
              </div>
              <div style={{ marginTop: '0.25rem' }}>
                <span className="badge badge-investigating" style={{ fontSize: '0.85rem' }}>
                  {report.status}
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="form-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="card" style={{ background: '#0f172a' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#60a5fa', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={15} /> Victim / Reporter Details
              </h4>
              <div style={{ fontSize: '0.875rem', lineHeight: '1.7' }}>
                <div><strong>Name:</strong> {report.reporterName}</div>
                <div><strong>Phone:</strong> {report.contactPhone}</div>
                <div><strong>Email:</strong> {report.contactEmail}</div>
              </div>
            </div>

            <div className="card" style={{ background: '#0f172a' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#60a5fa', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CreditCard size={15} /> Fraud Transaction Info
              </h4>
              <div style={{ fontSize: '0.875rem', lineHeight: '1.7' }}>
                <div><strong>Payment App:</strong> {report.paymentApp}</div>
                <div><strong>Fraudster UPI:</strong> <span className="mono" style={{ color: '#06b6d4' }}>{report.upiId}</span></div>
                <div><strong>UTR Reference:</strong> <span className="mono">{report.transactionRef || 'N/A'}</span></div>
                <div><strong>Incident Time:</strong> {formatDate(report.incidentDate)}</div>
              </div>
            </div>
          </div>

          {/* Full Narrative */}
          <div className="card" style={{ background: '#0f172a', marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#60a5fa', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FileText size={15} /> Incident Description
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#e2e8f0', whiteSpace: 'pre-line' }}>
              {report.description}
            </p>
            {report.fraudsterDetails && (
              <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-dim)', fontSize: '0.85rem', color: '#94a3b8' }}>
                <strong style={{ color: '#f43f5e' }}>Fraudster Contact / Leads:</strong> {report.fraudsterDetails}
              </div>
            )}
            {report.evidenceUrl && (
              <div style={{ marginTop: '0.75rem' }}>
                <a 
                  href={report.evidenceUrl} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.775rem', padding: '0.35rem 0.75rem' }}
                >
                  <ExternalLink size={14} /> View Uploaded Screenshot Evidence
                </a>
              </div>
            )}
          </div>

          {/* Status Update & Investigator Notes */}
          <div className="card" style={{ background: '#0f172a' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#c084fc', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={16} /> Investigation Audit & Status Management
            </h4>

            <form onSubmit={handleUpdate} style={{ marginBottom: '1.25rem' }}>
              <div className="form-grid" style={{ marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Update Case Status</label>
                  <select 
                    className="form-control"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Pending Review">Pending Review</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Escalated to CyberCell">Escalated to CyberCell / NPCI</option>
                    <option value="Resolved">Resolved / Refunded</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Update Priority / Severity</label>
                  <select 
                    className="form-control"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    <option value="Critical">Critical (High Financial Loss)</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Add Investigator Log Note</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Sent VPA freeze notice to bank; NPCI acknowledgement #982173."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isUpdating}
                style={{ fontSize: '0.85rem' }}
              >
                {isUpdating ? 'Saving Update...' : 'Save Case Updates & Note'}
              </button>
            </form>

            {/* Audit History Timeline */}
            <div style={{ borderTop: '1px solid var(--border-dim)', paddingTop: '1rem' }}>
              <h5 style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.85rem' }}>
                Investigation Log Timeline
              </h5>
              <div className="timeline">
                {(report.investigatorNotes || []).map((item, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <div className="timeline-date">{formatDate(item.timestamp)}</div>
                      <div style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>{item.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button 
            className="btn btn-danger"
            onClick={() => {
              onDeleteReport(report.id);
              onClose();
            }}
          >
            Delete Incident Ticket
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}
