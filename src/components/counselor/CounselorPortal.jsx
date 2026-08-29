import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  AlertTriangle, 
  Flame, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Phone, 
  Video, 
  FileText, 
  Search, 
  Filter, 
  Volume2, 
  Send, 
  ShieldCheck,
  UserCheck,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import RiskBadge from '../common/RiskBadge';
import SymptomRadar from '../common/SymptomRadar';
import ReportExportModal from '../common/ReportExportModal';
import { api } from '../../api';

export default function CounselorPortal({ onCaseUpdated, refreshTrigger }) {
  const [assessments, setAssessments] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [filterRisk, setFilterRisk] = useState('HIGH'); // Default to High Risk as requested
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Clinical note editing state
  const [clinicalNoteText, setClinicalNoteText] = useState('');
  const [caseStatus, setCaseStatus] = useState('IN_REVIEW');
  const [assignedCounselorName, setAssignedCounselorName] = useState('Dr. Priya Nair');
  const [selectedReportForExport, setSelectedReportForExport] = useState(null);

  // Counselor active profile
  const [currentCounselor, setCurrentCounselor] = useState({
    name: 'Dr. Priya Nair',
    title: 'Senior Clinical Trauma Specialist',
    phone: '+91 98200 11223'
  });

  useEffect(() => {
    loadCounselorData();
  }, [refreshTrigger]);

  const loadCounselorData = async () => {
    setIsLoading(true);
    try {
      const [assData, counsData] = await Promise.all([
        api.getAssessments(),
        api.getCounselors()
      ]);
      setAssessments(assData || []);
      setCounselors(counsData || []);

      // Auto-select first High-Risk case
      const highRisk = assData.find(a => a.riskLevel === 'HIGH' || a.percentage >= 70);
      if (highRisk && !selectedCase) {
        selectCaseForReview(highRisk);
      } else if (assData.length > 0 && !selectedCase) {
        selectCaseForReview(assData[0]);
      }
    } catch (e) {
      console.error('Error loading counselor data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const selectCaseForReview = (record) => {
    setSelectedCase(record);
    setClinicalNoteText(record.counselorNotes || '');
    setCaseStatus(record.status || 'IN_REVIEW');
    setAssignedCounselorName(record.assignedCounselor || currentCounselor.name);
  };

  // Save clinical notes & update case status
  const handleSaveClinicalNotes = async () => {
    if (!selectedCase) return;
    try {
      const updated = await api.updateAssessment(selectedCase.id, {
        counselorNotes: clinicalNoteText,
        status: caseStatus,
        assignedCounselor: assignedCounselorName,
        counselorName: currentCounselor.name
      });

      if (updated && updated.data) {
        setSelectedCase(updated.data);
        await loadCounselorData();
        if (onCaseUpdated) onCaseUpdated(updated.data);
        alert(`Case ${selectedCase.id} successfully updated with clinical notes!`);
      }
    } catch (e) {
      console.error('Error saving clinical notes:', e);
      alert('Error updating case record.');
    }
  };

  // Quick Action Dispatchers
  const handleQuickIntervention = async (type) => {
    if (!selectedCase) return;
    let newNote = '';
    let newStatus = caseStatus;

    if (type === 'CALL') {
      newNote = `[${new Date().toLocaleTimeString()}] Urgent tele-counseling call initiated by ${currentCounselor.name}. Grounding techniques practiced.`;
      newStatus = 'IN_SESSION';
    } else if (type === 'STABILIZE') {
      newNote = `[${new Date().toLocaleTimeString()}] Victim demonstrated decreased acute distress. Triage status marked as Stabilized. Scheduled follow-up in 48 hours.`;
      newStatus = 'STABILIZED';
    } else if (type === 'EMERGENCY_DISPATCH') {
      newNote = `[${new Date().toLocaleTimeString()}] CRITICAL: Tele-MANAS emergency ground support dispatched for immediate psychiatric safety protocol.`;
      newStatus = 'ESCALATED';
    }

    setClinicalNoteText(prev => `${prev}\n${newNote}`.trim());
    setCaseStatus(newStatus);

    await api.updateAssessment(selectedCase.id, {
      counselorNotes: `${clinicalNoteText}\n${newNote}`.trim(),
      status: newStatus,
      assignedCounselor: assignedCounselorName,
      counselorName: currentCounselor.name
    });

    await loadCounselorData();
    alert(`Intervention action recorded: ${type}`);
  };

  // Filtered assessment list
  const filteredList = assessments.filter(a => {
    const matchesRisk = filterRisk === 'ALL' ? true : a.riskLevel === filterRisk;
    const matchesSearch = searchQuery === '' ||
      a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.inputText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRisk && matchesSearch;
  });

  const highRiskCount = assessments.filter(a => a.riskLevel === 'HIGH' || a.percentage >= 70).length;

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Counselor Triage Header Banner */}
      <div className="glass-panel" style={{ padding: '24px 32px', background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.2), rgba(15, 23, 42, 0.9))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-high" style={{ animation: 'pulse-red 2s infinite' }}>
                <Flame size={14} /> High-Risk Priority Triage Active
              </span>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Automated Victim Trauma Routing
              </span>
            </div>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px', color: '#ffffff' }}>
              Clinical Counselor Intervention Suite
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.925rem', maxWidth: '720px', margin: '4px 0 0' }}>
              Victim trauma reports classified with <strong>HIGH RISK (&ge; 70%)</strong> are automatically dispatched to this queue for rapid clinical triage, acoustic speech sentiment review, and urgent psychological intervention.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid #f43f5e',
              borderRadius: '16px',
              padding: '12px 20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fb7185', fontFamily: 'var(--font-mono)' }}>
                {highRiskCount}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#fecdd3', textTransform: 'uppercase', fontWeight: 700 }}>
                High-Risk Cases Pending
              </div>
            </div>

            <button
              onClick={loadCounselorData}
              className="btn btn-outline"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              <span>Refresh Queue</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Left = Patient Triage Queue | Right = Detailed Victim Dossier & Intervention */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.95fr) minmax(0, 1.35fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: Triage Patient List */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Filters & Search */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search victims by name, trigger phrase, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '40px', fontSize: '0.85rem' }}
              />
            </div>

            {/* Risk Filter Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setFilterRisk('HIGH')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '10px',
                  border: filterRisk === 'HIGH' ? '1px solid #f43f5e' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: filterRisk === 'HIGH' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: filterRisk === 'HIGH' ? '#fb7185' : '#94a3b8',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Flame size={14} />
                <span>High Risk ({assessments.filter(a => a.riskLevel === 'HIGH').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterRisk('MEDIUM')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '10px',
                  border: filterRisk === 'MEDIUM' ? '1px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: filterRisk === 'MEDIUM' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: filterRisk === 'MEDIUM' ? '#fbbf24' : '#94a3b8',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Medium ({assessments.filter(a => a.riskLevel === 'MEDIUM').length})
              </button>

              <button
                type="button"
                onClick={() => setFilterRisk('ALL')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: filterRisk === 'ALL' ? '1px solid #6366f1' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: filterRisk === 'ALL' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: filterRisk === 'ALL' ? '#ffffff' : '#94a3b8',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                All ({assessments.length})
              </button>
            </div>
          </div>

          {/* Victim Cards Queue */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '680px', overflowY: 'auto', paddingRight: '4px' }}>
            {filteredList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 10px', color: '#94a3b8' }}>
                <CheckCircle2 size={36} color="#10b981" style={{ margin: '0 auto 12px' }} />
                <p>No cases matching current filter.</p>
              </div>
            ) : (
              filteredList.map(record => {
                const isSelected = selectedCase?.id === record.id;
                const isHighRisk = record.riskLevel === 'HIGH';

                return (
                  <div
                    key={record.id}
                    onClick={() => selectCaseForReview(record)}
                    style={{
                      background: isSelected 
                        ? 'rgba(99, 102, 241, 0.18)' 
                        : (isHighRisk ? 'rgba(244, 63, 94, 0.06)' : 'rgba(255, 255, 255, 0.03)'),
                      border: isSelected 
                        ? '2px solid #818cf8' 
                        : (isHighRisk ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)'),
                      borderRadius: '14px',
                      padding: '14px 16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: isHighRisk && !isSelected ? '0 0 14px rgba(244, 63, 94, 0.15)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <strong style={{ fontSize: '0.95rem', color: '#ffffff' }}>
                          {record.patientName}
                        </strong>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {record.patientAge} yrs • {record.gender} • {new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <RiskBadge riskLevel={record.riskLevel} percentage={record.percentage} size="sm" />
                    </div>

                    <p style={{
                      fontSize: '0.8rem',
                      color: '#cbd5e1',
                      margin: '0 0 10px',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      "{record.inputText}"
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                      <span style={{
                        color: record.status === 'ESCALATED' ? '#fb7185' : '#34d399',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        ● {record.status}
                      </span>
                      <span style={{ color: '#818cf8' }}>
                        {record.audioUrl ? '🎙️ Voice + NLP' : '📝 Text NLP'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Case Dossier & Clinical Intervention */}
        {selectedCase ? (
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Header of Dossier */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '16px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {selectedCase.patientName}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                    ({selectedCase.id})
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '4px' }}>
                  📞 {selectedCase.contactNumber} • Age {selectedCase.patientAge} • Logged at {new Date(selectedCase.createdAt).toLocaleString()}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <RiskBadge riskLevel={selectedCase.riskLevel} percentage={selectedCase.percentage} size="lg" />
                <button
                  onClick={() => setSelectedReportForExport(selectedCase)}
                  className="btn btn-outline btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <FileText size={14} />
                  <span>Clinical Report</span>
                </button>
              </div>
            </div>

            {/* Audio Voice Player (If Audio was recorded) */}
            {selectedCase.audioUrl && (
              <div style={{
                background: 'rgba(2, 6, 23, 0.7)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                borderRadius: '14px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'rgba(6, 182, 212, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Volume2 size={20} color="#38bdf8" />
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.85rem', color: '#ffffff', display: 'block' }}>
                      Victim Recorded Audio Entry ({selectedCase.audioDuration || '24s'})
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Acoustic Cadence & Tremor Analysis Attached
                    </span>
                  </div>
                </div>
                <audio controls src={selectedCase.audioUrl} style={{ height: '34px', minWidth: '240px' }} />
              </div>
            )}

            {/* Victim Transcript & Highlighted Trauma Markers */}
            <div>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                Full Psychological Narrative Transcript:
              </span>
              <div style={{
                background: 'rgba(2, 6, 23, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '0.925rem',
                lineHeight: '1.6',
                color: '#e2e8f0'
              }}>
                "{selectedCase.inputText}"
              </div>

              {/* Detected Trigger Chips */}
              {selectedCase.detectedTriggers && selectedCase.detectedTriggers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                  {selectedCase.detectedTriggers.map((trig, i) => (
                    <span
                      key={i}
                      style={{
                        background: 'rgba(244, 63, 94, 0.15)',
                        border: '1px solid #f43f5e',
                        color: '#fb7185',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '6px'
                      }}
                    >
                      ⚠️ {trig.term} ({trig.category})
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Multi-Modal Trauma Radar Category Breakdown */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '14px',
              padding: '16px'
            }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
                AI Diagnostic Symptom Radar:
              </span>
              <SymptomRadar categories={selectedCase.categoryBreakdown || {}} />
            </div>

            {/* Quick Action Intervention Triggers */}
            <div>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
                Immediate Clinical Interventions:
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleQuickIntervention('CALL')}
                  className="btn btn-primary btn-sm"
                  style={{ gap: '6px' }}
                >
                  <Phone size={14} />
                  <span>Launch Tele-Counseling</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickIntervention('STABILIZE')}
                  className="btn btn-success btn-sm"
                  style={{ gap: '6px' }}
                >
                  <CheckCircle2 size={14} />
                  <span>Mark as Stabilized</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickIntervention('EMERGENCY_DISPATCH')}
                  className="btn btn-danger btn-sm"
                  style={{ gap: '6px' }}
                >
                  <AlertTriangle size={14} />
                  <span>Dispatch SOS Team</span>
                </button>
              </div>
            </div>

            {/* Clinical Notes & Status Editor */}
            <div style={{
              background: 'rgba(2, 6, 23, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '14px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#818cf8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Stethoscope size={16} />
                  Counselor Clinical DSM-5 Notes & Treatment Plan:
                </label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <select
                    value={caseStatus}
                    onChange={(e) => setCaseStatus(e.target.value)}
                    style={{ width: 'auto', padding: '4px 10px', fontSize: '0.8rem' }}
                  >
                    <option value="ESCALATED">ESCALATED (High Risk)</option>
                    <option value="IN_REVIEW">IN REVIEW</option>
                    <option value="IN_SESSION">IN ACTIVE SESSION</option>
                    <option value="STABILIZED">STABILIZED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              <textarea
                rows={4}
                value={clinicalNoteText}
                onChange={(e) => setClinicalNoteText(e.target.value)}
                placeholder="Enter clinical observations, psychological assessments, grounding recommendations given, or DSM-5 criteria..."
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleSaveClinicalNotes}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Send size={14} />
                  <span>Save Clinical Record & Update Status</span>
                </button>
              </div>
            </div>

          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '60px 24px', textAlign: 'center', color: '#94a3b8' }}>
            <Stethoscope size={56} color="#0284c7" style={{ margin: '0 auto 16px', opacity: 0.7 }} />
            <h3 style={{ color: '#ffffff', fontSize: '1.3rem' }}>Select a Victim Case</h3>
            <p style={{ fontSize: '0.9rem', maxWidth: '400px', margin: '8px auto 0' }}>
              Choose any patient assessment from the triage queue on the left to review audio transcripts, AI trauma metrics, and dispatch clinical interventions.
            </p>
          </div>
        )}
      </div>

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
