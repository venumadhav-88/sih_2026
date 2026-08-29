import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Flame, Heart } from 'lucide-react';

export default function RiskBadge({ riskLevel = 'LOW', percentage = 0, showScore = true, size = 'md' }) {
  const level = (riskLevel || 'LOW').toUpperCase();

  const isHigh = level === 'HIGH' || percentage >= 70;
  const isMed = level === 'MEDIUM' || (percentage >= 40 && percentage < 70);

  const getStyle = () => {
    if (isHigh) {
      return {
        bg: 'rgba(244, 63, 94, 0.14)',
        text: '#fda4af',
        border: '1px solid rgba(251, 113, 133, 0.6)',
        glow: '0 0 16px rgba(244, 63, 94, 0.3)',
        icon: <Flame size={size === 'lg' ? 18 : 14} color="#fb7185" />
      };
    }
    if (isMed) {
      return {
        bg: 'rgba(245, 158, 11, 0.14)',
        text: '#fde68a',
        border: '1px solid rgba(251, 191, 36, 0.6)',
        glow: '0 0 16px rgba(245, 158, 11, 0.25)',
        icon: <AlertTriangle size={size === 'lg' ? 18 : 14} color="#fbbf24" />
      };
    }
    return {
      bg: 'rgba(45, 212, 191, 0.14)',
      text: '#99f6e4',
      border: '1px solid rgba(45, 212, 191, 0.6)',
      glow: '0 0 16px rgba(45, 212, 191, 0.25)',
      icon: <CheckCircle2 size={size === 'lg' ? 18 : 14} color="#2dd4bf" />
    };
  };

  const style = getStyle();

  const sizeStyles = {
    sm: { padding: '3px 9px', fontSize: '0.72rem' },
    md: { padding: '5px 14px', fontSize: '0.82rem' },
    lg: { padding: '9px 20px', fontSize: '0.975rem' }
  }[size] || { padding: '5px 14px', fontSize: '0.82rem' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        background: style.bg,
        color: style.text,
        border: style.border,
        boxShadow: style.glow,
        borderRadius: '9999px',
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        fontFamily: 'var(--font-heading)',
        ...sizeStyles
      }}
    >
      {style.icon}
      <span>{level} RISK</span>
      {showScore && percentage !== undefined && (
        <span style={{
          background: 'rgba(0, 0, 0, 0.35)',
          padding: '1px 7px',
          borderRadius: '10px',
          fontSize: '0.9em',
          fontWeight: 800,
          fontFamily: 'var(--font-mono)'
        }}>
          {percentage}%
        </span>
      )}
    </span>
  );
}
