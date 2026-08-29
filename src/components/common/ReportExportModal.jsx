import React from 'react';
import { X, Printer, Download, ShieldCheck, Activity, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import RiskBadge from './RiskBadge';
import SymptomRadar from './SymptomRadar';

export default function ReportExportModal({ record, onClose }) {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(2, 6, 23, 0.85)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 200,
      padding: '20px'
    }}>
      <div style={{
        background: '#0f172a',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '24px',
        maxWidth: '850px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.75)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header Actions Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(2, 6, 23, 0.5)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} color="#818cf8" />
            <span style={{ fontWeight: 700, fontSize: '1rem', color: '#f8fafc' }}>
              Official AI Psychological Trauma Clinical Evaluation Report
            </span>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handlePrint}
              className="btn btn-outline btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: '#94a3b8',
                borderRadius: '8px',
                padding: '6px',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Report Content */}
        <div id="printable-report" style={{ padding: '32px', color: '#e2e8f0' }}>
          {/* Official Letterhead */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '2px solid rgba(99, 102, 241, 0.4)',
            paddingBottom: '20px',
            marginBottom: '24px'
          }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                MindShield AI Trauma Clinical Intelligence
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
                Smart India Hackathon 2026 Initiative • Automated Psychiatric Trauma Triage System
              </p>
              <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                Affiliated with Tele-MANAS & National Mental Health Framework
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Report ID</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#818cf8' }}>
                {record.id}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                {new Date(record.createdAt || Date.now()).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Patient Details & Risk Summary Banner */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '24px'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Patient Name:</span>
              <strong style={{ fontSize: '1rem', color: '#ffffff' }}>{record.patientName}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Age / Gender:</span>
              <strong style={{ color: '#ffffff' }}>{record.patientAge || '24'} yrs / {record.gender || 'Female'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Assigned Counselor:</span>
              <strong style={{ color: '#818cf8' }}>{record.assignedCounselor || 'Dr. Priya Nair'}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Overall Trauma Risk:</span>
              <div style={{ marginTop: '4px' }}>
                <RiskBadge riskLevel={record.riskLevel} percentage={record.percentage} size="md" />
              </div>
            </div>
          </div>

          {/* AI Clinical Diagnostic Insights */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="#6366f1" />
              Multi-Modal Trauma Category Breakdown
            </h3>
            <div style={{
              background: 'rgba(2, 6, 23, 0.5)',
              padding: '18px',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <SymptomRadar categories={record.categoryBreakdown || {}} />
            </div>
          </div>

          {/* Victim Narrative Transcript & Highlighted Triggers */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
              Victim Recorded Narrative Transcript
            </h3>
            <div style={{
              background: 'rgba(2, 6, 23, 0.6)',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.9rem',
              lineHeight: '1.6',
              color: '#cbd5e1',
              fontStyle: 'italic'
            }}>
              "{record.inputText}"
            </div>

            {/* Detected Trigger Keywords */}
            {record.detectedTriggers && record.detectedTriggers.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  AI Detected Distress Trigger Markers:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {record.detectedTriggers.map((trig, i) => (
                    <span
                      key={i}
                      style={{
                        background: 'rgba(244, 63, 94, 0.12)',
                        border: '1px solid rgba(244, 63, 94, 0.3)',
                        color: '#fb7185',
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: 600
                      }}
                    >
                      {trig.term} ({trig.category})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Acoustic Speech Metrics */}
          {record.voiceMetrics && (
            <div style={{
              marginBottom: '24px',
              background: 'rgba(6, 182, 212, 0.06)',
              border: '1px solid rgba(6, 182, 212, 0.2)',
              borderRadius: '12px',
              padding: '14px 18px'
            }}>
              <h4 style={{ fontSize: '0.85rem', color: '#38bdf8', textTransform: 'uppercase', marginBottom: '6px' }}>
                Acoustic Voice Prosody Metrics
              </h4>
              <div style={{ display: 'flex', gap: '24px', fontSize: '0.825rem', color: '#cbd5e1' }}>
                <div>Stress Score: <strong>{record.voiceMetrics.voiceStressScore}%</strong></div>
                <div>Cadence: <strong>{record.voiceMetrics.cadenceAnalysis}</strong></div>
                <div>Tremor Index: <strong>{record.voiceMetrics.tremorIndex}</strong></div>
              </div>
            </div>
          )}

          {/* Counselor Clinical Sign-off */}
          <div style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: '20px'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Counselor Clinical Notes:</span>
              <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#e2e8f0', maxWidth: '480px' }}>
                {record.counselorNotes || 'Under active triage and psychological observation.'}
              </p>
            </div>
            <div style={{ textAlign: 'center', minWidth: '180px' }}>
              <div style={{ height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: 'Brush Script MT, cursive', fontSize: '1.4rem', color: '#818cf8' }}>
                  Dr. P. Nair
                </span>
              </div>
              <div style={{ borderTop: '1px solid #475569', paddingTop: '4px', fontSize: '0.75rem', color: '#94a3b8' }}>
                Clinical Trauma Specialist
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
