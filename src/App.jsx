import React, { useState, useEffect } from 'react';
import Header from './components/common/Header';
import PatientPortal from './components/patient/PatientPortal';
import CounselorPortal from './components/counselor/CounselorPortal';
import AdminPortal from './components/admin/AdminPortal';
import { api } from './api';
import { ShieldAlert, AlertTriangle, X, Heart, ExternalLink } from 'lucide-react';

export default function App() {
  const [activePortal, setActivePortal] = useState('patient'); // 'patient', 'counselor', 'admin'
  const [highRiskCount, setHighRiskCount] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeAlertToast, setActiveAlertToast] = useState(null);

  // Poll / refresh active assessments stats
  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  const fetchStats = async () => {
    try {
      const highRisk = await api.getHighRiskAssessments();
      setHighRiskCount(highRisk.length);
    } catch (e) {
      console.warn('Could not poll high risk count:', e);
    }
  };

  // Called when patient submits an assessment
  const handleAssessmentSubmitted = (newRecord) => {
    setRefreshTrigger(prev => prev + 1);

    if (newRecord.riskLevel === 'HIGH') {
      setActiveAlertToast({
        title: '🚨 HIGH RISK TRAUMA ESCALATION',
        message: `Patient ${newRecord.patientName} scored ${newRecord.percentage}% trauma distress. Automated alert dispatched to Counselor Triage Queue.`,
        recordId: newRecord.id
      });
    }
  };

  const handleCaseUpdated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDataReset = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Header with 3 Portal Switcher */}
      <Header
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        highRiskCount={highRiskCount}
      />

      {/* Global Real-time Emergency Toast Alert */}
      {activeAlertToast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 300,
          background: '',
          border: '2px solid #f43f5e',
          boxShadow: '0 0 35px rgba(244, 63, 94, 0.5)',
          borderRadius: '16px',
          padding: '16px 20px',
          maxWidth: '420px',
          display: 'flex',
          gap: '12px',
          animation: 'pulse-red 2s infinite'
        }}>
          <AlertTriangle size={24} color="#fb7185" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.85rem', color: '#fb7185' }}>
                {activeAlertToast.title}
              </strong>
              <button
                onClick={() => setActiveAlertToast(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: '4px 0 8px', fontSize: '0.78rem', color: '#e2e8f0', lineHeight: '1.4' }}>
              {activeAlertToast.message}
            </p>
            <button
              onClick={() => {
                setActivePortal('counselor');
                setActiveAlertToast(null);
              }}
              className="btn btn-danger btn-sm"
              style={{ fontSize: '0.72rem', padding: '4px 10px' }}
            >
              Open Counselor Triage Board
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Portal View */}
      <main style={{ flex: 1, paddingBottom: '40px' }}>
        {activePortal === 'patient' && (
          <PatientPortal
            onAssessmentSubmitted={handleAssessmentSubmitted}
            refreshTrigger={refreshTrigger}
          />
        )}

        {activePortal === 'counselor' && (
          <CounselorPortal
            onCaseUpdated={handleCaseUpdated}
            refreshTrigger={refreshTrigger}
          />
        )}

        {activePortal === 'admin' && (
          <AdminPortal
            refreshTrigger={refreshTrigger}
            onDataReset={handleDataReset}
          />
        )}
      </main>

      {/* SIH Hackathon Footer */}
      <footer style={{
        background: '(2, 6, 23, 0.95)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '24px 20px',
        color: '#94a3b8',
        fontSize: '0.825rem'
      }}>
        <div style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <strong style={{ color: '#ffffff' }}>MindShield AI</strong> — Smart India Hackathon (SIH) 2026 Initiative
            <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#64748b' }}>
              AI Detection & Multimodal Monitoring Platform for Victims Undergoing Psychological Traumas
            </p>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1' }}>
              <Heart size={14} color="#f43f5e" /> National Tele-MANAS Framework
            </span>
            <span style={{ background: 'rgba(255, 255, 255, 0.06)', padding: '4px 10px', borderRadius: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
              AI Engine v2.4 Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
