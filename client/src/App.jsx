import React, { useState, useEffect } from 'react';
import { ShieldCheck, LayoutDashboard, FileText, PlusCircle, ShieldAlert, LifeBuoy, AlertCircle } from 'lucide-react';
import StatsOverview from './components/StatsOverview';
import ReportList from './components/ReportList';
import ReportForm from './components/ReportForm';
import ReportDetailModal from './components/ReportDetailModal';
import SafetyGuide from './components/SafetyGuide';
import Toast from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'registry', 'new-report', 'guide'
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  
  const [selectedReport, setSelectedReport] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Fetch Reports from API
  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('API failed');
      const data = await res.json();
      if (data.success) {
        setReports(data.data);
        setApiOnline(true);
      }
    } catch (err) {
      console.error('Failed to fetch reports:', err);
      setApiOnline(false);
    }
  };

  // Fetch Stats from API
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) throw new Error('API failed');
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Initial Load & Refresh
  const loadAllData = async () => {
    setIsLoading(true);
    await Promise.all([fetchReports(), fetchStats()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Handle Form Submission Success
  const handleReportSubmitted = (newReport) => {
    setReports(prev => [newReport, ...prev]);
    fetchStats();
    setActiveTab('registry');
  };

  // Handle Report Update (from modal)
  const handleReportUpdated = (updatedReport) => {
    setReports(prev => prev.map(r => r.id === updatedReport.id ? updatedReport : r));
    setSelectedReport(updatedReport);
    fetchStats();
  };

  // Handle Report Deletion
  const handleDeleteReport = async (reportId) => {
    if (!window.confirm(`Are you sure you want to delete report '${reportId}'? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/reports/${reportId}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success) {
        setReports(prev => prev.filter(r => r.id !== reportId));
        addToast(`Report ${reportId} deleted.`, 'info');
        fetchStats();
        if (selectedReport && selectedReport.id === reportId) {
          setSelectedReport(null);
        }
      } else {
        addToast(data.message || 'Failed to delete report.', 'error');
      }
    } catch (err) {
      console.error('Error deleting report:', err);
      addToast('Failed to delete report. Check network connection.', 'error');
    }
  };

  return (
    <div className="app-container">
      {/* Toast Manager */}
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Top Navbar */}
      <header className="navbar">
        <a href="#" className="brand" onClick={() => setActiveTab('dashboard')}>
          <div className="brand-icon">
            <ShieldCheck size={28} />
          </div>
          <div className="brand-text">
            <h1>SurakshaUPI</h1>
            <p>Digital Payment Fraud Portal</p>
          </div>
        </a>

        <div className="nav-right">
          {apiOnline ? (
            <div className="status-badge">
              <span className="pulse-dot"></span> API Server: Connected
            </div>
          ) : (
            <div className="status-badge" style={{ background: 'rgba(244,63,94,0.1)', borderColor: 'rgba(244,63,94,0.3)', color: '#f43f5e' }}>
              <AlertCircle size={14} /> Offline Mode
            </div>
          )}
          <button 
            className="btn btn-primary"
            onClick={() => setActiveTab('new-report')}
          >
            <PlusCircle size={18} /> File Report
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={18} /> Dashboard & Metrics
        </button>
        <button 
          className={`tab-btn ${activeTab === 'registry' ? 'active' : ''}`}
          onClick={() => setActiveTab('registry')}
        >
          <FileText size={18} /> Incident Registry ({reports.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'new-report' ? 'active' : ''}`}
          onClick={() => setActiveTab('new-report')}
        >
          <PlusCircle size={18} /> Report Fraud Incident
        </button>
        <button 
          className={`tab-btn ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveTab('guide')}
        >
          <LifeBuoy size={18} /> UPI Safety & Helpline
        </button>
      </nav>

      {/* Main Content Area */}
      <main>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: '#94a3b8' }}>
            <div className="pulse-dot" style={{ width: '16px', height: '16px', margin: '0 auto 1rem auto' }}></div>
            <p>Loading SurakshaUPI Fraud Portal Data...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <>
                <StatsOverview 
                  stats={stats} 
                  onNavigateToReport={() => setActiveTab('new-report')}
                  onNavigateToGuide={() => setActiveTab('guide')}
                />
                <h3 style={{ fontSize: '1.15rem', color: 'white', marginBottom: '1rem' }}>
                  Recent Fraud Submissions
                </h3>
                <ReportList 
                  reports={reports.slice(0, 4)} 
                  onSelectReport={(report) => setSelectedReport(report)}
                  onDeleteReport={handleDeleteReport}
                  searchFilter={searchFilter}
                  setSearchFilter={setSearchFilter}
                />
              </>
            )}

            {activeTab === 'registry' && (
              <ReportList 
                reports={reports} 
                onSelectReport={(report) => setSelectedReport(report)}
                onDeleteReport={handleDeleteReport}
                searchFilter={searchFilter}
                setSearchFilter={setSearchFilter}
              />
            )}

            {activeTab === 'new-report' && (
              <ReportForm 
                onSubmitSuccess={handleReportSubmitted}
                addToast={addToast}
              />
            )}

            {activeTab === 'guide' && (
              <SafetyGuide />
            )}
          </>
        )}
      </main>

      {/* Report Detail Modal */}
      {selectedReport && (
        <ReportDetailModal 
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onUpdateReport={handleReportUpdated}
          onDeleteReport={handleDeleteReport}
          addToast={addToast}
        />
      )}
    </div>
  );
}
