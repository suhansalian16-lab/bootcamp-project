import React, { useState } from 'react';
import { Send, AlertCircle, Sparkles, Shield, User, Phone, Mail, Calendar, CreditCard, IndianRupee, FileText, Link, HelpCircle } from 'lucide-react';

const PAYMENT_APPS = [
  'Google Pay',
  'PhonePe',
  'Paytm',
  'BHIM',
  'Cred Pay',
  'Amazon Pay',
  'YONO SBI',
  'WhatsApp Pay',
  'iMobile ICICI',
  'Other UPI App'
];

const SCAM_CATEGORIES = [
  'Fake Collect Request',
  'OLX / Impersonation Scam',
  'Fake Customer Care',
  'Electricity Bill Threat',
  'Phishing / Fake Web Link',
  'SIM Swap / OTP Scam',
  'Fake QR Code',
  'Remote Access App (AnyDesk/TeamViewer)',
  'Job / Investment Refund Fraud',
  'Other Digital Payment Scam'
];

export default function ReportForm({ onSubmitSuccess, addToast }) {
  const [formData, setFormData] = useState({
    reporterName: '',
    contactEmail: '',
    contactPhone: '',
    incidentDate: new Date(Date.now() - 3600 * 1000).toISOString().slice(0, 16),
    paymentApp: 'Google Pay',
    upiId: '',
    transactionRef: '',
    amount: '',
    incidentType: 'Fake Collect Request',
    description: '',
    evidenceUrl: '',
    fraudsterDetails: '',
    severity: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate severity based on amount
  const calculateSeverity = (amount) => {
    const numAmount = parseFloat(amount) || 0;
    if (numAmount >= 25000) return 'Critical';
    else if (numAmount >= 10000) return 'High';
    else if (numAmount >= 3000) return 'Medium';
    else return 'Low';
  };

  // Auto-fill sample button for quick testing
  const handlePreFillSample = () => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const sampleAmount = '18500';
    setFormData({
      reporterName: 'Ananya Deshmukh',
      contactEmail: 'ananya.d@example.com',
      contactPhone: '9822011234',
      incidentDate: new Date().toISOString().slice(0, 16),
      paymentApp: 'PhonePe',
      upiId: `cashback.phonepe.${randomSuffix}@ybl`,
      transactionRef: `423981${randomSuffix}771`,
      amount: sampleAmount,
      incidentType: 'Fake Collect Request',
      description: 'Scammer sent a PhonePe notification claiming I won ₹18,500 scratch card. Clicking approve debited ₹18,500 from my HDFC bank account instead.',
      evidenceUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800',
      fraudsterDetails: 'WhatsApp Call from +91 91234 56789. Voice sounded like automated bot giving instructions in Hindi/English.',
      severity: calculateSeverity(sampleAmount)
    });
    setErrors({});
    addToast('Sample report data pre-filled!', 'info');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.reporterName.trim()) {
      newErrors.reporterName = 'Reporter name is required.';
    } else if (formData.reporterName.trim().length < 2) {
      newErrors.reporterName = 'Name must be at least 2 characters.';
    }

    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail.trim())) {
      newErrors.contactEmail = 'Enter a valid email address.';
    }

    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = 'Contact phone number is required.';
    } else if (!/^[6-9]\d{9}$/.test(formData.contactPhone.trim())) {
      newErrors.contactPhone = 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210).';
    }

    if (!formData.incidentDate) {
      newErrors.incidentDate = 'Incident date and time is required.';
    } else if (new Date(formData.incidentDate) > new Date()) {
      newErrors.incidentDate = 'Incident date cannot be in the future.';
    }

    if (!formData.paymentApp) {
      newErrors.paymentApp = 'Payment app selection is required.';
    }

    if (!formData.upiId.trim()) {
      newErrors.upiId = 'Fraudster UPI ID / VPA is required.';
    } else if (!/^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9.\-_]+$/.test(formData.upiId.trim())) {
      newErrors.upiId = 'Invalid UPI ID format (e.g. handle@upi or user@okaxis).';
    }

    if (!formData.amount) {
      newErrors.amount = 'Amount involved is required.';
    } else if (isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number greater than ₹0.';
    }

    if (!formData.incidentType) {
      newErrors.incidentType = 'Incident type selection is required.';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Incident description is required.';
    } else if (formData.description.trim().length < 15) {
      newErrors.description = `Description must be at least 15 characters (currently ${formData.description.trim().length}).`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedFormData = { ...formData, [name]: value };
    
    // Auto-calculate severity based on amount
    if (name === 'amount' && value) {
      updatedFormData.severity = calculateSeverity(value);
    }
    
    setFormData(updatedFormData);

    // Clear error for this field as user types
    if (errors[name]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast('Please correct the validation errors in the form.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        addToast(`Report submitted successfully! Ticket Reference: ${result.data.id}`, 'success');
        if (onSubmitSuccess) onSubmitSuccess(result.data);
      } else {
        if (result.errors) {
          setErrors(result.errors);
        }
        addToast(result.message || 'Failed to submit fraud report.', 'error');
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      addToast('Network error while submitting report. Ensure server is online.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '840px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-dim)', paddingBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Shield size={24} color="#3b82f6" /> Submit Digital Payment Fraud Report
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.2rem' }}>
            Provide accurate details to register your complaint for Cyber Cell investigation & bank blocking.
          </p>
        </div>
        <button 
          type="button" 
          className="btn btn-secondary"
          onClick={handlePreFillSample}
          style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
        >
          <Sparkles size={14} color="#f59e0b" /> Pre-fill Sample Scam
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Section 1: Reporter Information */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '1rem', color: '#60a5fa', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <User size={18} /> 1. Reporter Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                type="text"
                name="reporterName"
                value={formData.reporterName}
                onChange={handleChange}
                placeholder="e.g. Rajesh Kumar"
                className={`form-control ${errors.reporterName ? 'error' : ''}`}
              />
              {errors.reporterName && <span className="error-text"><AlertCircle size={14} /> {errors.reporterName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Contact Phone (10-Digit Mobile) <span className="required">*</span>
              </label>
              <input
                type="tel"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                maxLength={10}
                className={`form-control ${errors.contactPhone ? 'error' : ''}`}
              />
              {errors.contactPhone && <span className="error-text"><AlertCircle size={14} /> {errors.contactPhone}</span>}
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                Contact Email Address <span className="required">*</span>
              </label>
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder="e.g. rajesh.k@example.com"
                className={`form-control ${errors.contactEmail ? 'error' : ''}`}
              />
              {errors.contactEmail && <span className="error-text"><AlertCircle size={14} /> {errors.contactEmail}</span>}
            </div>
          </div>
        </div>

        {/* Section 2: Incident & Transaction Details */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '1rem', color: '#60a5fa', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CreditCard size={18} /> 2. Transaction & UPI Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Incident Date & Time <span className="required">*</span>
              </label>
              <input
                type="datetime-local"
                name="incidentDate"
                value={formData.incidentDate}
                onChange={handleChange}
                className={`form-control ${errors.incidentDate ? 'error' : ''}`}
              />
              {errors.incidentDate && <span className="error-text"><AlertCircle size={14} /> {errors.incidentDate}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Payment App Used <span className="required">*</span>
              </label>
              <select
                name="paymentApp"
                value={formData.paymentApp}
                onChange={handleChange}
                className={`form-control ${errors.paymentApp ? 'error' : ''}`}
              >
                {PAYMENT_APPS.map(app => (
                  <option key={app} value={app}>{app}</option>
                ))}
              </select>
              {errors.paymentApp && <span className="error-text"><AlertCircle size={14} /> {errors.paymentApp}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Fraudster UPI ID / VPA <span className="required">*</span>
              </label>
              <input
                type="text"
                name="upiId"
                value={formData.upiId}
                onChange={handleChange}
                placeholder="e.g. refund.dept@okaxis or 9876543210@paytm"
                className={`form-control mono ${errors.upiId ? 'error' : ''}`}
              />
              {errors.upiId ? (
                <span className="error-text"><AlertCircle size={14} /> {errors.upiId}</span>
              ) : (
                <span className="help-text">UPI Virtual Payment Address of the fraudster recipient.</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Amount Involved (₹ INR) <span className="required">*</span>
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  min="1"
                  step="any"
                  className={`form-control mono ${errors.amount ? 'error' : ''}`}
                  style={{ flex: 1 }}
                />
                {formData.amount && (
                  <div style={{
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    marginTop: '0.25rem',
                    whiteSpace: 'nowrap',
                    backgroundColor: formData.severity === 'Critical' ? 'rgba(239, 68, 68, 0.1)' : 
                                      formData.severity === 'High' ? 'rgba(244, 63, 94, 0.1)' :
                                      formData.severity === 'Medium' ? 'rgba(245, 158, 11, 0.1)' :
                                      'rgba(34, 197, 94, 0.1)',
                    color: formData.severity === 'Critical' ? '#ef4444' :
                           formData.severity === 'High' ? '#f43f5e' :
                           formData.severity === 'Medium' ? '#f59e0b' :
                           '#22c55e'
                  }}>
                    Priority: {formData.severity}
                  </div>
                )}
              </div>
              {errors.amount && <span className="error-text"><AlertCircle size={14} /> {errors.amount}</span>}
              <span className="help-text">
                {formData.amount ? `₹${formData.amount} = ${formData.severity} Priority` : ''}
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Transaction Ref / UTR No. (12 Digits)
              </label>
              <input
                type="text"
                name="transactionRef"
                value={formData.transactionRef}
                onChange={handleChange}
                placeholder="e.g. 423910847192"
                maxLength={20}
                className="form-control mono"
              />
              <span className="help-text">Check your bank SMS or app transaction details for the UTR number.</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Incident Category <span className="required">*</span>
              </label>
              <select
                name="incidentType"
                value={formData.incidentType}
                onChange={handleChange}
                className={`form-control ${errors.incidentType ? 'error' : ''}`}
              >
                {SCAM_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.incidentType && <span className="error-text"><AlertCircle size={14} /> {errors.incidentType}</span>}
            </div>
          </div>
        </div>

        {/* Section 3: Description & Proof */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '1rem', color: '#60a5fa', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={18} /> 3. Incident Description & Evidence
          </h3>

          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">
                Detailed Incident Narrative <span className="required">*</span>
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Explain clearly step-by-step how the scam happened (e.g. received call, clicked QR code, pressed collect request button, PIN entry)."
                className={`form-control ${errors.description ? 'error' : ''}`}
              />
              {errors.description && <span className="error-text"><AlertCircle size={14} /> {errors.description}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Fraudster Phone / WhatsApp / Profile Info
              </label>
              <input
                type="text"
                name="fraudsterDetails"
                value={formData.fraudsterDetails}
                onChange={handleChange}
                placeholder="e.g. Caller number +91 99112 44332, OLX username Captain Verma"
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Evidence Screenshot URL / Image Link
              </label>
              <input
                type="url"
                name="evidenceUrl"
                value={formData.evidenceUrl}
                onChange={handleChange}
                placeholder="e.g. https://imgur.com/screenshot.jpg"
                className="form-control"
              />
            </div>
          </div>
        </div>

        {/* Form Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid var(--border-dim)', paddingTop: '1.25rem' }}>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ padding: '0.75rem 1.75rem', fontSize: '1rem' }}
          >
            {isSubmitting ? (
              <span>Submitting Report...</span>
            ) : (
              <>
                <Send size={18} /> File Official Fraud Report
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
