import React from 'react';
import { 
  ShieldAlert, 
  Activity, 
  User, 
  Stethoscope, 
  Sliders, 
  HeartHandshake, 
  AlertTriangle,
  Sparkles,
  Heart
} from 'lucide-react';

export default function Header({ activePortal, setActivePortal, highRiskCount = 0 }) {
  return (
    <header style={{
      background: 'rgba(14, 22, 38, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '14px 28px'
    }}>
      <div style={{
        maxWidth: '1440px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Brand & SIH Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #6366f1 0%, #0ea5e9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(99, 102, 241, 0.4)'
          }}>
            <Heart size={24} color="#ffffff" fill="#ffffff" fillOpacity={0.2} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{
                fontSize: '1.3rem',
                fontWeight: 800,
                margin: 0,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #ffffff 0%, #bae6fd 60%, #a5b4fc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                MindShield AI
              </h1>
              <span style={{
                background: 'rgba(56, 189, 248, 0.15)',
                color: '#7dd3fc',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '8px',
                padding: '2px 8px',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.04em'
              }}>
                SIH 2026
              </span>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
              Psychological Trauma Detection & Real-time Victim Monitoring Ecosystem
            </p>
          </div>
        </div>

        {/* 3 Dedicated Portal Nav Switcher */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(10, 16, 29, 0.7)',
          padding: '5px',
          borderRadius: '18px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
        }}>
          {/* Patient Portal Button */}
          <button
            onClick={() => setActivePortal('patient')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '14px',
              border: 'none',
              background: activePortal === 'patient' ? 'linear-gradient(135deg, #6366f1 0%, #0ea5e9 100%)' : 'transparent',
              color: activePortal === 'patient' ? '#ffffff' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activePortal === 'patient' ? '0 4px 14px rgba(99, 102, 241, 0.35)' : 'none'
            }}
          >
            <User size={16} />
            <span>Patient Sanctuary</span>
          </button>

          {/* Counselor Portal Button */}
          <button
            onClick={() => setActivePortal('counselor')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '14px',
              border: 'none',
              background: activePortal === 'counselor' ? 'linear-gradient(135deg, #0d9488 0%, #0284c7 100%)' : 'transparent',
              color: activePortal === 'counselor' ? '#ffffff' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              position: 'relative',
              transition: 'all 0.2s ease',
              boxShadow: activePortal === 'counselor' ? '0 4px 14px rgba(13, 148, 136, 0.35)' : 'none'
            }}
          >
            <Stethoscope size={16} />
            <span>Counselor Triage</span>
            {highRiskCount > 0 && (
              <span style={{
                background: '#f43f5e',
                color: '#ffffff',
                fontSize: '0.7rem',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '10px',
                marginLeft: '4px',
                boxShadow: '0 0 10px rgba(244, 63, 94, 0.5)'
              }}>
                {highRiskCount} High Risk
              </span>
            )}
          </button>

          {/* Admin Portal Button */}
          <button
            onClick={() => setActivePortal('admin')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '14px',
              border: 'none',
              background: activePortal === 'admin' ? 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' : 'transparent',
              color: activePortal === 'admin' ? '#ffffff' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activePortal === 'admin' ? '0 4px 14px rgba(124, 58, 237, 0.35)' : 'none'
            }}
          >
            <Sliders size={16} />
            <span>Admin Intelligence</span>
          </button>
        </nav>

        {/* Live System Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            background: 'rgba(45, 212, 191, 0.12)',
            border: '1px solid rgba(45, 212, 191, 0.3)',
            borderRadius: '20px',
            fontSize: '0.8rem',
            color: '#5eead4',
            fontWeight: 600
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#2dd4bf',
              boxShadow: '0 0 10px #2dd4bf'
            }} />
            <span>AI Trauma Engine Active</span>
          </div>
        </div>
      </div>
    </header>
  );
}
