import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Users, 
  Activity, 
  ShieldAlert, 
  Trash2, 
  FileText, 
  RefreshCw, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  Layers, 
  Settings, 
  Flame, 
  RotateCcw,
  Sparkles,
  UserPlus
} from 'lucide-react';
import RiskBadge from '../common/RiskBadge';
import SymptomRadar from '../common/SymptomRadar';
import ReportExportModal from '../common/ReportExportModal';
import { api } from '../../api';

export default function AdminPortal({ refreshTrigger, onDataReset }) {
  const [stats, setStats] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [settings, setSettings] = useState({
    highRiskThreshold: 70,
    mediumRiskThreshold: 40,
    autoEscalateHighRisk: true,
    primaryHelpline: 'Tele-MANAS (14416) / KIRAN (1800-599-0019)'
  });

  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'records', 'counselors', 'settings', 'logs'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReportForExport, setSelectedReportForExport] = useState(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, [refreshTrigger]);

  const loadAdminData = async () => {
    try {
      const [statsData, assData, counsData, logsData, settingsData] = await Promise.all([
        api.getAdminStats(),
        api.getAssessments(),
        api.getCounselors(),
        api.getAuditLogs(),
        api.getSettings()
      ]);

      if (statsData) setStats(statsData);
      if (assData) setAssessments(assData);
      if (counsData) setCounselors(counsData);
      if (logsData) setAuditLogs(logsData);
      if (settingsData) setSettings(settingsData);
    } catch (e) {
      console.error('Error loading admin data:', e);
    }
  };

  // Delete victim assessment record
  const handleDeleteRecord = async (id) => {
    if (!window.confirm(`Are you sure you want to permanently delete assessment ${id}?`)) return;
    try {
      await api.deleteAssessment(id);
      await loadAdminData();
      alert('Record deleted successfully.');
    } catch (e) {
      console.error('Error deleting record:', e);
      alert('Error deleting record.');
    }
  };

  // Save AI Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await api.updateSettings(settings);
      await loadAdminData();
      alert('System AI thresholds and settings updated successfully!');
    } catch (e) {
      console.error('Error saving settings:', e);
      alert('Error saving settings.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Reset demo database for SIH Presentation
  const handleResetDemo = async () => {
    if (!window.confirm('Reset database to realistic clinical scenario seed cases for SIH Hackathon presentation?')) return;
    try {
      await api.resetDemoData();
      await loadAdminData();
      if (onDataReset) onDataReset();
      alert('Database successfully restored to pristine SIH demonstration state!');
    } catch (e) {
      console.error('Error resetting demo data:', e);
      alert('Error resetting demo data.');
    }
  };

  // Filter records
  const filteredAssessments = assessments.filter(a => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return a.patientName.toLowerCase().includes(q) ||
           a.inputText.toLowerCase().includes(q) ||
           a.riskLevel.toLowerCase().includes(q) ||
           a.id.toLowerCase().includes(q);
  });

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Admin Master Header Banner */}
      <div className="glass-panel" style={{ padding: '24px 32px', background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(15, 23, 42, 0.9))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd', borderColor: '#8b5cf6' }}>
                <ShieldAlert size={14} /> Master Administration & Intelligence
              </span>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Smart India Hackathon 2026 Platform Control
              </span>
            </div>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px', color: '#ffffff' }}>
              System Trauma Analytics & Management
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.925rem', maxWidth: '700px', margin: '4px 0 0' }}>
              Monitor population psychological distress trends, manage victim clinical records, oversee counselor workloads, and configure AI sensitivity thresholds.
            </p>
          </div>

          {/* Quick Admin Actions */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handleResetDemo}
              className="btn btn-outline"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderColor: '#818cf8', color: '#a5b4fc' }}
            >
              <RotateCcw size={16} />
              <span>Reset SIH Demo Data</span>
            </button>
            <button
              onClick={loadAdminData}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={16} />
              <span>Sync System Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '8px',
        overflowX: 'auto'
      }}>
        {[
          { id: 'overview', label: 'Trauma Analytics Overview', icon: <Activity size={16} /> },
          { id: 'records', label: `Victim Records (${assessments.length})`, icon: <FileText size={16} /> },
          { id: 'counselors', label: `Counselor Directory (${counselors.length})`, icon: <Users size={16} /> },
          { id: 'settings', label: 'AI Model Calibration', icon: <Sliders size={16} /> },
          { id: 'logs', label: 'System Audit Logs', icon: <Layers size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              border: 'none',
              background: activeTab === tab.id ? 'rgba(124, 58, 237, 0.25)' : 'transparent',
              color: activeTab === tab.id ? '#c4b5fd' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              borderBottom: activeTab === tab.id ? '2px solid #a78bfa' : '2px solid transparent',
              transition: 'all 0.2s ease'
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Key KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.85rem' }}>
                <span>Total Victims Monitored</span>
                <Users size={18} color="#6366f1" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
                {stats?.totalAssessments || assessments.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '4px' }}>
                ↑ 100% active screening coverage
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(244, 63, 94, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fb7185', fontSize: '0.85rem' }}>
                <span>High-Risk Emergency Cases</span>
                <Flame size={18} color="#f43f5e" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fb7185', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
                {stats?.highRiskCount || assessments.filter(a => a.riskLevel === 'HIGH').length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#fecdd3', marginTop: '4px' }}>
                Auto-routed to counselors
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fbbf24', fontSize: '0.85rem' }}>
                <span>Medium-Risk Triage</span>
                <AlertTriangle size={18} color="#f59e0b" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
                {stats?.mediumRiskCount || assessments.filter(a => a.riskLevel === 'MEDIUM').length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#fde68a', marginTop: '4px' }}>
                Assigned self-grounding exercises
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34d399', fontSize: '0.85rem' }}>
                <span>Low Risk / Stabilized</span>
                <CheckCircle2 size={18} color="#10b981" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
                {stats?.lowRiskCount || assessments.filter(a => a.riskLevel === 'LOW').length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', marginTop: '4px' }}>
                Routine monitoring
              </div>
            </div>
          </div>

          {/* Analytics Charts & Aggregated Category Radar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
            
            {/* Risk Distribution Breakdown */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} color="#818cf8" />
                Victim Risk Level Distribution
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* High Risk Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                    <span style={{ color: '#fb7185', fontWeight: 600 }}>High Risk (&ge; 70% Trauma)</span>
                    <span style={{ color: '#fb7185', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'HIGH').length / assessments.length) * 100) : 0}%
                    </span>
                  </div>
                  <div style={{ height: '10px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'HIGH').length / assessments.length) * 100) : 0}%`,
                      background: 'linear-gradient(90deg, #f43f5e, #e11d48)',
                      boxShadow: '0 0 10px rgba(244, 63, 94, 0.5)'
                    }} />
                  </div>
                </div>

                {/* Medium Risk Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                    <span style={{ color: '#fbbf24', fontWeight: 600 }}>Medium Risk (40 - 69% Trauma)</span>
                    <span style={{ color: '#fbbf24', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'MEDIUM').length / assessments.length) * 100) : 0}%
                    </span>
                  </div>
                  <div style={{ height: '10px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'MEDIUM').length / assessments.length) * 100) : 0}%`,
                      background: 'linear-gradient(90deg, #f59e0b, #d97706)',
                      boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)'
                    }} />
                  </div>
                </div>

                {/* Low Risk Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                    <span style={{ color: '#34d399', fontWeight: 600 }}>Low Risk (0 - 39% Mild / Stable)</span>
                    <span style={{ color: '#34d399', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'LOW').length / assessments.length) * 100) : 0}%
                    </span>
                  </div>
                  <div style={{ height: '10px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${assessments.length > 0 ? Math.round((assessments.filter(a => a.riskLevel === 'LOW').length / assessments.length) * 100) : 0}%`,
                      background: 'linear-gradient(90deg, #10b981, #059669)',
                      boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
                    }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Aggregated Symptom Radar */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} color="#c4b5fd" />
                Aggregated Population Trauma Indices
              </h3>
              <SymptomRadar categories={stats?.categoryAverages || { ptsd: 45, anxiety: 62, depression: 58, panic: 38, dissociation: 30 }} />
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: MASTER VICTIM RECORDS TABLE */}
      {activeTab === 'records' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Master Victim Trauma Records Repository</h3>
            
            <div style={{ position: 'relative', minWidth: '280px' }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search by name, ID, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: '#94a3b8' }}>
                  <th style={{ padding: '12px 10px' }}>Case ID</th>
                  <th style={{ padding: '12px 10px' }}>Patient</th>
                  <th style={{ padding: '12px 10px' }}>Age/Gender</th>
                  <th style={{ padding: '12px 10px' }}>Input Mode</th>
                  <th style={{ padding: '12px 10px' }}>AI Trauma Risk %</th>
                  <th style={{ padding: '12px 10px' }}>Assigned Counselor</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                  <th style={{ padding: '12px 10px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.map(record => (
                  <tr key={record.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#cbd5e1' }}>
                    <td style={{ padding: '12px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#818cf8' }}>
                      {record.id}
                    </td>
                    <td style={{ padding: '12px 10px', fontWeight: 600, color: '#ffffff' }}>
                      {record.patientName}
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      {record.patientAge} / {record.gender}
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <span style={{ background: 'rgba(255, 255, 255, 0.06)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.72rem' }}>
                        {record.inputType}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <RiskBadge riskLevel={record.riskLevel} percentage={record.percentage} size="sm" />
                    </td>
                    <td style={{ padding: '12px 10px', fontSize: '0.8rem' }}>
                      {record.assignedCounselor || 'Unassigned'}
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <span style={{
                        color: record.status === 'ESCALATED' ? '#fb7185' : '#34d399',
                        fontWeight: 700,
                        fontSize: '0.75rem'
                      }}>
                        {record.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => setSelectedReportForExport(record)}
                          className="btn btn-outline btn-sm"
                          title="View Clinical Report"
                        >
                          <FileText size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(record.id)}
                          className="btn btn-outline btn-sm"
                          style={{ color: '#fb7185', borderColor: 'rgba(244, 63, 94, 0.3)' }}
                          title="Delete Record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: COUNSELOR DIRECTORY */}
      {activeTab === 'counselors' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Clinical Counselor Roster & Caseload Monitoring</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {counselors.map(c => (
              <div
                key={c.id}
                style={{
                  background: 'rgba(2, 6, 23, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                      {c.name}
                    </h4>
                    <span style={{ fontSize: '0.8rem', color: '#818cf8' }}>{c.title}</span>
                  </div>
                  <span style={{
                    background: c.status === 'AVAILABLE' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    color: c.status === 'AVAILABLE' ? '#34d399' : '#fbbf24',
                    border: `1px solid ${c.status === 'AVAILABLE' ? '#10b981' : '#f59e0b'}`,
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}>
                    {c.status}
                  </span>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                  <div>🎯 Specialization: <strong>{c.specialization}</strong></div>
                  <div>📧 {c.email} • 📞 {c.phone}</div>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '10px',
                  borderRadius: '10px',
                  textAlign: 'center',
                  fontSize: '0.78rem'
                }}>
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fb7185', fontFamily: 'var(--font-mono)' }}>
                      {c.activeCases}
                    </div>
                    <span style={{ color: '#94a3b8' }}>Active High-Risk Cases</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                      {c.resolvedCases}
                    </div>
                    <span style={{ color: '#94a3b8' }}>Stabilized Victims</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AI MODEL CALIBRATION */}
      {activeTab === 'settings' && (
        <div className="glass-panel" style={{ padding: '24px', maxWidth: '700px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={20} color="#818cf8" />
            AI Trauma Detection Engine Calibration
          </h3>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                <span>High-Risk Sensitivity Threshold:</span>
                <span style={{ color: '#fb7185', fontWeight: 800 }}>{settings.highRiskThreshold}%</span>
              </label>
              <input
                type="range"
                min="50"
                max="90"
                value={settings.highRiskThreshold}
                onChange={(e) => setSettings({ ...settings, highRiskThreshold: Number(e.target.value) })}
              />
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Victim assessments scoring at or above this percentage trigger automated Counselor Escalation.
              </span>
            </div>

            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                <span>Medium-Risk Threshold:</span>
                <span style={{ color: '#fbbf24', fontWeight: 800 }}>{settings.mediumRiskThreshold}%</span>
              </label>
              <input
                type="range"
                min="25"
                max="60"
                value={settings.mediumRiskThreshold}
                onChange={(e) => setSettings({ ...settings, mediumRiskThreshold: Number(e.target.value) })}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', display: 'block', marginBottom: '6px' }}>
                Primary National Crisis Helpline:
              </label>
              <input
                type="text"
                value={settings.primaryHelpline}
                onChange={(e) => setSettings({ ...settings, primaryHelpline: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button
                type="submit"
                disabled={isSavingSettings}
                className="btn btn-primary"
              >
                {isSavingSettings ? 'Saving...' : 'Save AI Model Thresholds'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>System Security & Audit Activity Trail</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {auditLogs.map((log, i) => (
              <div
                key={log.id || i}
                style={{
                  background: 'rgba(2, 6, 23, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.825rem'
                }}
              >
                <div>
                  <strong style={{ color: '#818cf8' }}>{log.action}</strong>
                  <span style={{ color: '#cbd5e1', marginLeft: '8px' }}>{log.details}</span>
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                  {new Date(log.timestamp).toLocaleTimeString()} • {log.user} ({log.role})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Report Modal */}
      {selectedReportForExport && (
        <ReportExportModal
          record={selectedReportForExport}
          onClose={() => setSelectedReportForExport(null)}
        />
      )}
    </div>
  );
}
