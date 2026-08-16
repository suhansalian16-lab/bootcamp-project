import React from 'react';
import { ShieldAlert, IndianRupee, FileCheck2, AlertOctagon, TrendingUp, PlusCircle, LifeBuoy } from 'lucide-react';

export default function StatsOverview({ stats, onNavigateToReport, onNavigateToGuide }) {
  if (!stats) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="card stat-card" style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e' }}>
            <ShieldAlert size={26} />
          </div>
          <div className="stat-info">
            <h3>Total Fraud Reported</h3>
            <div className="stat-value">{stats.totalReports}</div>
            <div className="stat-sub">{stats.pendingCount} Pending Review</div>
          </div>
        </div>

        <div className="card stat-card" style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <IndianRupee size={26} />
          </div>
          <div className="stat-info">
            <h3>Total Financial Loss</h3>
            <div className="stat-value" style={{ color: '#fbbf24' }}>{formatCurrency(stats.totalAmountLost)}</div>
            <div className="stat-sub">Reported UPI transactions</div>
          </div>
        </div>

        <div className="card stat-card" style={{ borderColor: 'rgba(139, 92, 246, 0.3)' }}>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
            <AlertOctagon size={26} />
          </div>
          <div className="stat-info">
            <h3>CyberCell Escalations</h3>
            <div className="stat-value" style={{ color: '#c084fc' }}>{stats.escalatedCount}</div>
            <div className="stat-sub">Forwarded to NPCI / 1930</div>
          </div>
        </div>

        <div className="card stat-card" style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <FileCheck2 size={26} />
          </div>
          <div className="stat-info">
            <h3>Resolution Rate</h3>
            <div className="stat-value" style={{ color: '#34d399' }}>{stats.resolutionRate}%</div>
            <div className="stat-sub">{stats.resolvedCount} Cases Refunded / Closed</div>
          </div>
        </div>
      </div>

      {/* Analytics & Quick Action Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {/* Scam Categories Breakdown */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="#3b82f6" /> Top Reported UPI Scam Types
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {Object.entries(stats.byIncidentType || {}).map(([type, count]) => {
              const percentage = stats.totalReports > 0 ? ((count / stats.totalReports) * 100).toFixed(0) : 0;
              return (
                <div key={type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 500, color: '#e2e8f0' }}>{type}</span>
                    <span style={{ color: '#94a3b8' }}>{count} ({percentage}%)</span>
                  </div>
                  <div style={{ height: '8px', background: '#0f172a', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        width: `${percentage}%`, 
                        background: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)',
                        borderRadius: '4px'
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Action Banner */}
        <div className="card" style={{ 
          background: 'linear-gradient(135deg, rgba(19, 27, 46, 0.9) 0%, rgba(30, 41, 67, 0.9) 100%)', 
          borderColor: 'rgba(59, 130, 246, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          justify: 'space-between'
        }}>
          <div>
            <div className="badge badge-pending" style={{ marginBottom: '0.75rem' }}>
              🛡️ Official Emergency Portal
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Victim of a Payment Fraud?</h3>
            <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
              Report immediately to lock fraudster UPI IDs, initiate bank lien requests, and generate official Cyber Cell complaint documentation within 24 hours.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onNavigateToReport}>
              <PlusCircle size={18} /> File Fraud Report Now
            </button>
            <button className="btn btn-secondary" onClick={onNavigateToGuide}>
              <LifeBuoy size={18} /> Helpline & Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
