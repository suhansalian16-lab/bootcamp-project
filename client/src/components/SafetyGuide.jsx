import React, { useState } from 'react';
import { PhoneCall, ShieldAlert, CheckCircle2, AlertTriangle, Lock, Smartphone, ExternalLink, HelpCircle } from 'lucide-react';

export default function SafetyGuide() {
  const [activeApp, setActiveApp] = useState('gpay');

  const appGuides = {
    gpay: {
      name: 'Google Pay',
      steps: [
        'Open Google Pay app → Tap your Profile Picture (top right corner).',
        'Tap Settings → Privacy & Security.',
        'Select "Block People" or report suspicious transaction under Activity history.',
        'Call GPay Toll-Free Fraud Emergency Line: 1800-419-0157 immediately.',
        'Contact your linked bank customer support to place a temporary lien block on UPI transactions.'
      ]
    },
    phonepe: {
      name: 'PhonePe',
      steps: [
        'Open PhonePe app → Tap History tab at the bottom.',
        'Select the fraudulent transaction → Tap "Contact PhonePe Support".',
        'Raise a Fraud / Unauthorised Debit ticket to immediately freeze the recipient wallet.',
        'Call PhonePe Customer Support: 080-68727374 / 022-68727374.',
        'File an official complaint on official portal: support.phonepe.com.'
      ]
    },
    paytm: {
      name: 'Paytm',
      steps: [
        'Open Paytm app → Tap 24x7 Help & Support on the home screen menu.',
        'Select "Report Fraud / Suspicious Activity" → Choose Payment / UPI issue.',
        'Select transaction and tap "Fraudulent debit report".',
        'Call Paytm Cyber Crime Hotline: 0120-4456-456.',
        'Lock your Paytm account via profile settings or logout all devices.'
      ]
    },
    bhim: {
      name: 'BHIM NPCI',
      steps: [
        'Open BHIM app → Go to Transaction History.',
        'Select the scam transaction → Tap "Raise Query / Dispute".',
        'Mark reason as "Fraudulent Collect Request / Scam".',
        'Call NPCI BHIM Toll Free Helpline: 1800-120-1740.',
        'Escalate complaint code to National Cyber Crime Portal (cybercrime.gov.in).'
      ]
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Helpline Callout Banner */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.2) 0%, rgba(225, 29, 72, 0.1) 100%)',
        borderColor: 'rgba(244, 63, 94, 0.4)',
        padding: '1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justify: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ 
            width: '56px', 
            height: '56px', 
            borderRadius: '50%', 
            background: 'rgba(244, 63, 94, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            color: '#f43f5e'
          }}>
            <PhoneCall size={28} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#fb7185', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              National Cyber Crime Toll-Free Hotline
            </div>
            <h2 style={{ fontSize: '2rem', color: 'white', lineHeight: '1.1' }}>
              Dial <span style={{ color: '#fb7185', fontFamily: 'var(--font-mono)' }}>1930</span>
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Government of India Citizen Financial Cyber Fraud Reporting Helpline (24x7).
            </p>
          </div>
        </div>

        <div>
          <a 
            href="https://cybercrime.gov.in" 
            target="_blank" 
            rel="noreferrer" 
            className="btn btn-primary"
            style={{ background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', borderColor: '#f43f5e' }}
          >
            <ExternalLink size={16} /> Visit CyberCrime.gov.in
          </a>
        </div>
      </div>

      {/* Crucial UPI Golden Safety Rules */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.15rem', color: '#60a5fa', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={20} /> 4 Golden Rules of UPI Payment Safety
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          <div style={{ background: '#0f172a', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-dim)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <Lock size={16} /> 1. PIN is ONLY for Paying
            </div>
            <p style={{ fontSize: '0.825rem', color: '#cbd5e1' }}>
              You NEVER need to enter your UPI PIN to receive money, cashback, or refunds. If an app asks for PIN, money will be DEBITED from your account.
            </p>
          </div>

          <div style={{ background: '#0f172a', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-dim)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <Smartphone size={16} /> 2. Beware of Remote Apps
            </div>
            <p style={{ fontSize: '0.825rem', color: '#cbd5e1' }}>
              Never install AnyDesk, TeamViewer, or QuickSupport screen-sharing apps on instructions from unknown callers claiming to be bank executives.
            </p>
          </div>

          <div style={{ background: '#0f172a', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-dim)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#a78bfa', fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <AlertTriangle size={16} /> 3. Check QR Code Text
            </div>
            <p style={{ fontSize: '0.825rem', color: '#cbd5e1' }}>
              Scanning a QR code means you are paying money out. Buyers on OLX or Quikr who send QR codes to "release money" are fraudsters.
            </p>
          </div>

          <div style={{ background: '#0f172a', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-dim)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4ade80', fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
              <CheckCircle2 size={16} /> 4. Ignore Google Ad Helplines
            </div>
            <p style={{ fontSize: '0.825rem', color: '#cbd5e1' }}>
              Fake customer care numbers are placed by scammers as paid Google Ads. Always use official in-app support options for help.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive App Emergency Guide Tabs */}
      <div className="card">
        <h3 style={{ fontSize: '1.15rem', color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HelpCircle size={20} color="#3b82f6" /> App-Specific Emergency Blocking Instructions
        </h3>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-dim)', paddingBottom: '0.75rem', overflowX: 'auto' }}>
          {Object.keys(appGuides).map(key => (
            <button
              key={key}
              className={`tab-btn ${activeApp === key ? 'active' : ''}`}
              onClick={() => setActiveApp(key)}
              style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
            >
              {appGuides[key].name}
            </button>
          ))}
        </div>

        <div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-dim)' }}>
          <h4 style={{ color: '#60a5fa', marginBottom: '0.85rem' }}>
            Emergency Steps for {appGuides[activeApp].name}:
          </h4>

          <ol style={{ paddingLeft: '1.25rem', color: '#e2e8f0', fontSize: '0.9rem', lineHeight: '1.8' }}>
            {appGuides[activeApp].steps.map((step, idx) => (
              <li key={idx} style={{ marginBottom: '0.5rem' }}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
