import React from 'react';
import { Activity, ShieldAlert, Zap, CloudRain, EyeOff } from 'lucide-react';

export default function SymptomRadar({ categories = {} }) {
  const items = [
    {
      key: 'ptsd',
      label: 'PTSD & Flashbacks',
      val: categories.ptsd || 15,
      color: '#fb7185',
      icon: <ShieldAlert size={16} color="#fb7185" />
    },
    {
      key: 'anxiety',
      label: 'Acute Anxiety & Stress',
      val: categories.anxiety || 20,
      color: '#fbbf24',
      icon: <Zap size={16} color="#fbbf24" />
    },
    {
      key: 'depression',
      label: 'Depression & Despair',
      val: categories.depression || 18,
      color: '#c084fc',
      icon: <CloudRain size={16} color="#c084fc" />
    },
    {
      key: 'panic',
      label: 'Panic Agitation',
      val: categories.panic || 12,
      color: '#f472b6',
      icon: <Activity size={16} color="#f472b6" />
    },
    {
      key: 'dissociation',
      label: 'Dissociation / Numbness',
      val: categories.dissociation || 10,
      color: '#2dd4bf',
      icon: <EyeOff size={16} color="#2dd4bf" />
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {items.map(item => (
        <div key={item.key}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', fontSize: '0.85rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontWeight: 500 }}>
              {item.icon}
              {item.label}
            </span>
            <span style={{ fontWeight: 700, color: item.color, fontFamily: 'var(--font-mono)' }}>
              {item.val}%
            </span>
          </div>
          {/* Progress track */}
          <div style={{
            height: '8px',
            width: '100%',
            background: 'rgba(255, 255, 255, 0.07)',
            borderRadius: '9999px',
            overflow: 'hidden',
            position: 'relative'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, Math.max(4, item.val))}%`,
              background: `linear-gradient(90deg, ${item.color}88, ${item.color})`,
              borderRadius: '9999px',
              transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 0 10px ${item.color}55`
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}
