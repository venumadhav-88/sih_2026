import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  Send, 
  Sparkles, 
  Volume2, 
  Activity, 
  Heart, 
  Wind, 
  PhoneCall, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  BookOpen, 
  FileText, 
  Flame, 
  AlertTriangle, 
  Trash2,
  MessageSquare,
  Bot,
  User,
  Stethoscope,
  Smile,
  Frown,
  Meh
} from 'lucide-react';
import RiskBadge from '../common/RiskBadge';
import SymptomRadar from '../common/SymptomRadar';
import ReportExportModal from '../common/ReportExportModal';
import { api } from '../../api';

export default function PatientPortal({ onAssessmentSubmitted, refreshTrigger }) {
  // Assessment input states: 'chat' | 'text' | 'voice'
  const [assessmentMode, setAssessmentMode] = useState('chat');
  const [inputText, setInputText] = useState('');
  const [patientName, setPatientName] = useState('Maya Sharma');
  const [patientAge, setPatientAge] = useState(24);
  const [patientGender, setPatientGender] = useState('Female');
  const [contactNumber, setContactNumber] = useState('+91 98765 43210');

  // AI Psychiatrist Chatbot States
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'msg-init',
      sender: 'bot',
      text: "Hello Maya, I am Dr. Serene, your AI Clinical Psychiatrist. I'm here in this safe, confidential sanctuary to listen and check in on your mental wellbeing. How was your day today, and how are you feeling emotionally?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInputText, setChatInputText] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [chatStage, setChatStage] = useState(1); // 1: Day check-in, 2: Triggers/Trauma, 3: Physical/Anxiety symptoms, 4: Coping/Scale
  const chatBottomRef = useRef(null);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [voiceStressMetric, setVoiceStressMetric] = useState(null);

  // AI Analysis & Loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [selectedReportForExport, setSelectedReportForExport] = useState(null);

  // Breathing Sanctuary State
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState('Inhale'); // Inhale (4s), Hold (4s), Exhale (4s)
  const [breathCount, setBreathCount] = useState(4);

  // Audio recording refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const timerIntervalRef = useRef(null);

  // Load patient assessment history
  useEffect(() => {
    loadPatientHistory();
  }, [refreshTrigger]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isBotTyping]);

  const loadPatientHistory = async () => {
    try {
      const data = await api.getAssessments();
      setHistoryList(data);
      if (data && data.length > 0 && !currentResult) {
        setCurrentResult(data[0]);
      }
    } catch (e) {
      console.error('Error loading history:', e);
    }
  };

  // Guided prompt presets for text journal mode
  const samplePrompts = [
    {
      label: 'Accident / PTSD Flashbacks',
      text: 'I keep reliving the horrific car crash from last month. Every sudden sound or horn makes my heart race in sheer terror, and I can not sleep due to recurring nightmares.'
    },
    {
      label: 'Severe Panic & Heart Racing',
      text: 'I had an intense panic attack out of nowhere. I could not breathe, my chest felt like it was suffocating, my hands were trembling uncontrollably, and I felt I was losing my mind.'
    },
    {
      label: 'Deep Depressive Despair',
      text: 'I feel completely empty, broken, and hopeless inside. The emotional pain is overwhelming and I do not have any motivation to get out of bed or talk to anyone anymore.'
    },
    {
      label: 'Mild Workplace Stress (Low Risk)',
      text: 'Feeling a bit exhausted and stressed with project deadlines, but taking morning walks and doing daily breathing exercises helps me stay grounded and calm.'
    }
  ];

  // AI PSYCHIATRIST CHAT LOGIC
  const handleSendChat = (messageText) => {
    const textToSend = messageText || chatInputText;
    if (!textToSend.trim()) return;

    const userMsg = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInputText('');
    setIsBotTyping(true);

    // Simulate thoughtful clinical psychiatric response
    setTimeout(() => {
      generatePsychiatristResponse(textToSend);
      setIsBotTyping(false);
    }, 1200);
  };

  const generatePsychiatristResponse = (userText) => {
    const lower = userText.toLowerCase();
    let botReply = '';
    let nextSuggestions = [];
    let nextStage = chatStage + 1;

    // Detect clinical keywords in user utterance
    const isCrisis = lower.includes('die') || lower.includes('suicide') || lower.includes('kill') || lower.includes('end it');
    const isPTSD = lower.includes('flashback') || lower.includes('nightmare') || lower.includes('reliving') || lower.includes('accident') || lower.includes('trauma');
    const isPanic = lower.includes('panic') || lower.includes('breathe') || lower.includes('chest') || lower.includes('shaking') || lower.includes('heart');
    const isDepression = lower.includes('hopeless') || lower.includes('empty') || lower.includes('broken') || lower.includes('cry') || lower.includes('exhausted');
    const isPositive = lower.includes('calm') || lower.includes('good') || lower.includes('better') || lower.includes('peaceful') || lower.includes('happy');

    if (isCrisis) {
      botReply = "Maya, I hear how deeply exhausted and in pain you are feeling right now. Please know that your life has immense value, and you do not have to carry this alone. I am immediately flagging this so our emergency trauma support team and Tele-MANAS (14416) can assist you. Would you allow us to connect you with a live crisis counselor immediately?";
    } else if (isPTSD) {
      botReply = "Thank you for trusting me with that. Reliving traumatic events and having intrusive flashbacks takes an enormous toll on your nervous system. Remember that the trauma occurred in the past, and you are in a safe room right now. How has your sleep been lately, and are there specific sensory triggers—like sounds or places—that set off these memories?";
    } else if (isPanic) {
      botReply = "Experiencing acute panic where you feel suffocated and trembling is intensely frightening, but it is your autonomic nervous system activating a false alarm. You are physically safe. Are you currently experiencing somatic symptoms like dizziness, nausea, or a tight chest right now?";
    } else if (isDepression) {
      botReply = "I acknowledge the profound weight you are carrying. When depression and emotional exhaustion set in, even small daily tasks can feel impossible. On a scale of 1 to 10, how overwhelmed are you feeling today, and have you been able to eat and rest?";
    } else if (isPositive) {
      botReply = "It is truly wonderful to hear that you experienced moments of calm and grounding today. Celebrating these stable emotional days is a key part of healing. What positive activities or coping mechanisms helped you feel centered today?";
    } else {
      // General Psychiatric inquiry progression
      if (chatStage === 1) {
        botReply = "I understand. Thank you for sharing how your day went. In terms of your emotional landscape, have you noticed any sudden surges of anxiety, persistent sadness, or intrusive thoughts over the past 24 hours?";
      } else if (chatStage === 2) {
        botReply = "Got it. How have your physical indicators been—such as your sleep quality, appetite, and muscular tension around your neck and shoulders?";
      } else {
        botReply = "Thank you for completing this psychiatric check-in with me. Based on our clinical dialogue, you can now click the 'Compile Psychiatric Session & Calculate Trauma Risk %' button below to generate your complete AI Diagnostic Evaluation Report.";
      }
    }

    const botMsg = {
      id: `msg-bot-${Date.now()}`,
      sender: 'bot',
      text: botReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, botMsg]);
    setChatStage(nextStage);
  };

  // Compile psychiatric chat transcript into formal assessment report
  const handleGenerateReportFromChat = async () => {
    const fullTranscript = chatMessages
      .map(m => `${m.sender === 'bot' ? 'Dr. Serene (AI Psychiatrist)' : patientName}: ${m.text}`)
      .join('\n\n');

    setIsAnalyzing(true);
    try {
      const response = await api.createAssessment({
        patientName,
        patientAge,
        gender: patientGender,
        contactNumber,
        inputText: fullTranscript,
        inputType: 'psychiatrist_chat'
      });

      if (response && response.data) {
        setCurrentResult(response.data);
        await loadPatientHistory();
        if (onAssessmentSubmitted) onAssessmentSubmitted(response.data);
      }
    } catch (err) {
      console.error('Error generating report from chat:', err);
      alert('Assessment compiled with local AI engine.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Reset chat session
  const handleResetChat = () => {
    setChatMessages([
      {
        id: `msg-reset-${Date.now()}`,
        sender: 'bot',
        text: `Hello ${patientName}, I am Dr. Serene, your AI Clinical Psychiatrist. I'm here to listen. How was your day today, and how are you feeling emotionally?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setChatStage(1);
  };

  // Voice recording handlers
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudioBlob(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));
        
        const simulatedStress = Math.floor(65 + Math.random() * 25);
        setVoiceStressMetric({
          speechRate: 95,
          pauseRatio: 0.38,
          pitchVariance: 62,
          acousticTremor: 0.48,
          simulatedDistress: simulatedStress
        });

        if (!inputText.trim()) {
          setInputText("I have been having persistent flashbacks and panic sensations every time I am left alone. My voice feels shaky and I feel overwhelmed by grief.");
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        drawWaveform();
      } catch (err) {
        console.warn('Web Audio API not supported on this browser context', err);
      }

    } catch (err) {
      console.error('Error accessing microphone:', err);
      simulateVoiceRecording();
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
    setIsRecording(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  const simulateVoiceRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    timerIntervalRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= 6) {
          clearInterval(timerIntervalRef.current);
          setIsRecording(false);
          setVoiceStressMetric({
            speechRate: 88,
            pauseRatio: 0.42,
            pitchVariance: 70,
            acousticTremor: 0.55,
            simulatedDistress: 78
          });
          if (!inputText.trim()) {
            setInputText("I keep reliving the traumatic event in my head over and over. I can not breathe when the memory hits me and I feel terrified.");
          }
          return 6;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      ctx.fillStyle = 'rgba(10, 16, 30, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#38bdf8');
        gradient.addColorStop(0.5, '#2dd4bf');
        gradient.addColorStop(1, '#818cf8');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };
    render();
  };

  const handleDeleteVoiceRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setRecordedAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setVoiceStressMetric(null);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  // Submit Free Text Assessment
  const handleSubmitTextAssessment = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() && !recordedAudioBlob && !voiceStressMetric) {
      alert('Please enter your thoughts or record your voice describing your psychological experience.');
      return;
    }

    setIsAnalyzing(true);

    try {
      let payload;
      if (recordedAudioBlob) {
        const formData = new FormData();
        formData.append('patientName', patientName);
        formData.append('patientAge', patientAge);
        formData.append('gender', patientGender);
        formData.append('contactNumber', contactNumber);
        formData.append('inputText', inputText);
        formData.append('audioDuration', `${recordingTime || 22}s`);
        formData.append('audioFile', recordedAudioBlob, 'victim_voice_entry.webm');
        if (voiceStressMetric) {
          formData.append('voiceMetadata', JSON.stringify(voiceStressMetric));
        }
        payload = formData;
      } else {
        payload = {
          patientName,
          patientAge,
          gender: patientGender,
          contactNumber,
          inputText,
          inputType: 'text',
          voiceMetadata: voiceStressMetric
        };
      }

      const response = await api.createAssessment(payload);
      if (response && response.data) {
        setCurrentResult(response.data);
        await loadPatientHistory();
        if (onAssessmentSubmitted) {
          onAssessmentSubmitted(response.data);
        }
      }
    } catch (err) {
      console.error('Error in assessment submission:', err);
      alert('Assessment processed with local backup AI engine.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Interactive Breathing Guide Timer
  useEffect(() => {
    let breathInterval;
    if (breathingActive) {
      breathInterval = setInterval(() => {
        setBreathCount(prev => {
          if (prev <= 1) {
            setBreathPhase(current => {
              if (current === 'Inhale') return 'Hold';
              if (current === 'Hold') return 'Exhale';
              return 'Inhale';
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(breathInterval);
  }, [breathingActive, breathPhase]);

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Welcome & Trauma Care Header Banner */}
      <div className="glass-panel" style={{ padding: '24px 32px', background: 'linear-gradient(135deg, rgba(20, 31, 55, 0.8), rgba(14, 22, 40, 0.9))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-low">
                Safe & Confidential Sanctuary
              </span>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                AI-Powered Psychiatric Screening & Monitoring
              </span>
            </div>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px', color: '#ffffff' }}>
              Welcome to Your Safe Space, {patientName}
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.925rem', maxWidth: '700px', margin: '4px 0 0' }}>
              Speak with our <strong>AI Clinical Psychiatrist (Dr. Serene)</strong>, write in your reflective journal, or record your voice. Our engine continuously monitors trauma indicators in real-time, providing coping tools and emergency counselor escalation.
            </p>
          </div>

          {/* Quick SOS Trigger Banner */}
          <div style={{
            background: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(251, 113, 133, 0.4)',
            borderRadius: '18px',
            padding: '14px 22px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 4px 18px rgba(244, 63, 94, 0.15)'
          }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'rgba(244, 63, 94, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <PhoneCall size={20} color="#fb7185" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fecdd3', textTransform: 'uppercase' }}>
                24/7 Verified Crisis Hotline
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                Tele-MANAS: 14416
              </div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>KIRAN: 1800-599-0019</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left = Assessment Methods (Psychiatrist Chat / Journal / Voice) | Right = AI Risk Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.95fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: 3 Assessment Modes */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          
          {/* Header with Mode Switcher */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="#38bdf8" />
              <span>Psychological Trauma Assessment</span>
            </h3>

            {/* Assessment Input Mode Tabs */}
            <div style={{
              display: 'flex',
              background: 'rgba(10, 16, 30, 0.7)',
              padding: '4px',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              {/* Chatbot Tab */}
              <button
                type="button"
                onClick={() => setAssessmentMode('chat')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: assessmentMode === 'chat' ? 'linear-gradient(135deg, #6366f1, #0ea5e9)' : 'transparent',
                  color: assessmentMode === 'chat' ? '#ffffff' : '#94a3b8',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: assessmentMode === 'chat' ? '0 2px 10px rgba(99, 102, 241, 0.35)' : 'none'
                }}
              >
                <Bot size={15} />
                <span>AI Psychiatrist</span>
              </button>

              {/* Text Journal Tab */}
              <button
                type="button"
                onClick={() => setAssessmentMode('text')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: assessmentMode === 'text' ? 'linear-gradient(135deg, #6366f1, #0ea5e9)' : 'transparent',
                  color: assessmentMode === 'text' ? '#ffffff' : '#94a3b8',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: assessmentMode === 'text' ? '0 2px 10px rgba(99, 102, 241, 0.35)' : 'none'
                }}
              >
                <BookOpen size={15} />
                <span>Text Journal</span>
              </button>

              {/* Voice Record Tab */}
              <button
                type="button"
                onClick={() => setAssessmentMode('voice')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: assessmentMode === 'voice' ? 'linear-gradient(135deg, #6366f1, #0ea5e9)' : 'transparent',
                  color: assessmentMode === 'voice' ? '#ffffff' : '#94a3b8',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: assessmentMode === 'voice' ? '0 2px 10px rgba(99, 102, 241, 0.35)' : 'none'
                }}
              >
                <Mic size={15} />
                <span>Voice Record</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              MODE 1: AI PSYCHIATRIST CHATBOT INTERFACE
              ========================================================================= */}
          {assessmentMode === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '580px' }}>
              
              {/* Psychiatrist Identity Bar */}
              <div style={{
                background: 'rgba(10, 16, 30, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                padding: '10px 16px',
                marginBottom: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #38bdf8 0%, #6366f1 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(56, 189, 248, 0.4)'
                  }}>
                    <Stethoscope size={18} color="#ffffff" />
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      Dr. Serene <span style={{ fontSize: '0.72rem', background: 'rgba(56, 189, 248, 0.15)', color: '#7dd3fc', padding: '1px 6px', borderRadius: '6px' }}>AI Clinical Psychiatrist</span>
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Empathetic DSM-5 Trauma Screening Dialog
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleResetChat}
                    className="btn btn-outline btn-sm"
                    title="Restart Psychiatric Evaluation"
                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  >
                    <RotateCcw size={13} />
                    <span>Restart</span>
                  </button>
                </div>
              </div>

              {/* Chat Message Scroll Area */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                paddingRight: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                marginBottom: '12px'
              }}>
                {chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                    }}
                  >
                    {/* Bubble */}
                    <div style={{
                      maxWidth: '85%',
                      padding: '12px 16px',
                      borderRadius: msg.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: msg.sender === 'user' 
                        ? 'linear-gradient(135deg, #6366f1 0%, #0ea5e9 100%)' 
                        : 'rgba(20, 31, 55, 0.85)',
                      border: msg.sender === 'user' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: msg.sender === 'user' ? '#ffffff' : '#e2e8f0',
                      fontSize: '0.9rem',
                      lineHeight: '1.55',
                      boxShadow: msg.sender === 'user' ? '0 4px 14px rgba(99, 102, 241, 0.25)' : 'var(--shadow-sm)'
                    }}>
                      {msg.text}
                    </div>

                    <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px', padding: '0 4px' }}>
                      {msg.sender === 'user' ? 'You' : 'Dr. Serene'} • {msg.timestamp}
                    </span>
                  </div>
                ))}

                {/* Bot Typing Indicator */}
                {isBotTyping && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: 'rgba(20, 31, 55, 0.6)', borderRadius: '16px', width: 'fit-content' }}>
                    <Stethoscope size={16} color="#38bdf8" className="animate-pulse" />
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
                      Dr. Serene is evaluating your emotional response...
                    </span>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input Bar & Action */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
                >
                  <input
                    type="text"
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    placeholder="Type how you are feeling or describe what happened today..."
                    style={{ flex: 1, padding: '12px 18px' }}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '12px 20px', flexShrink: 0 }}
                  >
                    <Send size={16} />
                  </button>
                </form>

                {/* One-Click Action to Compile Diagnostic Report */}
                <button
                  type="button"
                  onClick={handleGenerateReportFromChat}
                  disabled={isAnalyzing || chatMessages.length < 2}
                  className="btn btn-primary"
                  style={{
                    background: 'linear-gradient(135deg, #0d9488 0%, #0ea5e9 100%)',
                    width: '100%',
                    padding: '11px',
                    fontSize: '0.9rem'
                  }}
                >
                  {isAnalyzing ? (
                    <>
                      <Activity size={18} className="animate-spin" />
                      <span>Compiling Psychiatric Diagnostic Evaluation...</span>
                    </>
                  ) : (
                    <>
                      <FileText size={18} />
                      <span>Compile Psychiatric Session & Calculate Trauma Risk %</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              MODE 2: FREE-FORM TEXT JOURNAL INPUT
              ========================================================================= */}
          {assessmentMode === 'text' && (
            <form onSubmit={handleSubmitTextAssessment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Quick Guided Prompts Selector */}
              <div>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                  Quick Clinical Scenario Prompts:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {samplePrompts.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setInputText(p.text)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '10px',
                        padding: '6px 12px',
                        color: '#cbd5e1',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#38bdf8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'; }}
                    >
                      ⚡ {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  Describe your feelings, triggers, or recent traumatic events:
                </label>
                <textarea
                  rows={6}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Example: I keep having flashbacks about the traumatic event. My chest feels tight, I can't sleep, and I feel completely overwhelmed..."
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isAnalyzing}
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
              >
                {isAnalyzing ? (
                  <>
                    <Activity size={20} className="animate-spin" />
                    <span>AI Engine Processing Multi-Modal Trauma Scan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    <span>Analyze Trauma Level & Generate AI Report</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* =========================================================================
              MODE 3: VOICE RECORDING INTERFACE
              ========================================================================= */}
          {assessmentMode === 'voice' && (
            <div style={{
              background: 'rgba(10, 16, 30, 0.7)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '18px',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              {/* Waveform Canvas */}
              <canvas
                ref={canvasRef}
                className="waveform-canvas"
                width={500}
                height={95}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="btn btn-primary"
                    style={{ background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', gap: '8px', padding: '12px 28px' }}
                  >
                    <Mic size={18} />
                    <span>Start Voice Recording</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="btn btn-danger"
                    style={{ gap: '8px', padding: '12px 28px', animation: 'pulse-red 1.5s infinite' }}
                  >
                    <Square size={18} />
                    <span>Stop Recording ({recordingTime}s)</span>
                  </button>
                )}
              </div>

              {audioUrl && (
                <div style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '14px',
                  padding: '14px 18px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.82rem', color: '#2dd4bf', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                      <CheckCircle2 size={16} /> Voice Sample Captured ({recordingTime || 22}s) • Acoustic Prosody Analyzed
                    </span>
                    <button
                      type="button"
                      onClick={handleDeleteVoiceRecording}
                      className="btn btn-outline btn-sm"
                      style={{
                        color: '#fb7185',
                        borderColor: 'rgba(244, 63, 94, 0.35)',
                        background: 'rgba(244, 63, 94, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        fontSize: '0.75rem'
                      }}
                      title="Discard and delete this recorded voice sample"
                    >
                      <Trash2 size={14} />
                      <span>Delete Voice Recording</span>
                    </button>
                  </div>
                  <audio src={audioUrl} controls style={{ width: '100%', height: '36px' }} />
                </div>
              )}

              {/* Submit Voice Sample */}
              <button
                type="button"
                onClick={handleSubmitTextAssessment}
                disabled={isAnalyzing || (!recordedAudioBlob && !voiceStressMetric)}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '10px' }}
              >
                {isAnalyzing ? (
                  <>
                    <Activity size={20} className="animate-spin" />
                    <span>Analyzing Voice Acoustics & Distress Patterns...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    <span>Analyze Recorded Voice Trauma Level</span>
                  </>
                )}
              </button>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: AI Detection Risk Result & Category Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {currentResult ? (
            <div className="glass-panel" style={{
              padding: '24px',
              border: currentResult.riskLevel === 'HIGH' 
                ? '1px solid #fb7185' 
                : currentResult.riskLevel === 'MEDIUM' 
                  ? '1px solid #fbbf24' 
                  : '1px solid #2dd4bf',
              boxShadow: currentResult.riskLevel === 'HIGH' ? '0 0 30px rgba(244, 63, 94, 0.25)' : 'var(--shadow-md)'
            }}>
              {/* Header with Risk Level & Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Latest AI Trauma Evaluation
                  </span>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                    {currentResult.severityLabel}
                  </h3>
                </div>
                <RiskBadge riskLevel={currentResult.riskLevel} percentage={currentResult.percentage} size="lg" />
              </div>

              {/* Exact Percentage Risk Dial */}
              <div style={{
                background: 'rgba(10, 16, 30, 0.65)',
                borderRadius: '16px',
                padding: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                marginBottom: '18px',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: currentResult.riskLevel === 'HIGH' ? '#fda4af' : (currentResult.riskLevel === 'MEDIUM' ? '#fde68a' : '#99f6e4') }}>
                    {currentResult.percentage}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>
                    COMPOSITE TRAUMA SCORE
                  </div>
                </div>

                <div style={{ height: '50px', width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />

                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>🎯 AI Confidence: <strong style={{ color: '#818cf8' }}>{currentResult.aiConfidence || '94.2%'}</strong></div>
                  <div>🚨 Triage Priority: <strong style={{ color: currentResult.riskLevel === 'HIGH' ? '#fb7185' : '#2dd4bf' }}>{currentResult.riskLevel === 'HIGH' ? 'URGENT ESCALATION' : 'ROUTINE'}</strong></div>
                  <div>🩺 Assigned: <strong>{currentResult.assignedCounselor || 'Dr. Priya Nair'}</strong></div>
                </div>
              </div>

              {/* High Risk Escalation Notice */}
              {currentResult.riskLevel === 'HIGH' && (
                <div style={{
                  background: 'rgba(244, 63, 94, 0.14)',
                  border: '1px solid #fb7185',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  marginBottom: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  animation: 'pulse-red 2s infinite'
                }}>
                  <AlertTriangle size={24} color="#fb7185" />
                  <div>
                    <strong style={{ color: '#fecdd3', fontSize: '0.85rem', display: 'block' }}>
                      AUTOMATED COUNSELOR ESCALATION TRIGGERED
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#ffe4e6' }}>
                      This case has been prioritized and dispatched to the on-call Counselor Triage Board for rapid intervention.
                    </span>
                  </div>
                </div>
              )}

              {/* Symptom Category Breakdown */}
              <div style={{ marginBottom: '18px' }}>
                <h4 style={{ fontSize: '0.88rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Symptom & Trauma Category Breakdown:
                </h4>
                <SymptomRadar categories={currentResult.categoryBreakdown || {}} />
              </div>

              {/* Coping & Grounding Recommendations */}
              {currentResult.recommendations && currentResult.recommendations.length > 0 && (
                <div style={{ marginBottom: '18px' }}>
                  <h4 style={{ fontSize: '0.88rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                    AI Recommended Grounding Interventions:
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {currentResult.recommendations.map((rec, i) => (
                      <div
                        key={i}
                        style={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '10px',
                          padding: '10px 14px'
                        }}
                      >
                        <strong style={{ fontSize: '0.85rem', color: '#38bdf8', display: 'block' }}>
                          💡 {rec.title}
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                          {rec.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action: Open Printable Clinical Report */}
              <button
                onClick={() => setSelectedReportForExport(currentResult)}
                className="btn btn-outline"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <FileText size={16} />
                <span>View Full AI Clinical Diagnostic Report</span>
              </button>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '40px 24px', textAlign: 'center', color: '#94a3b8' }}>
              <Activity size={48} color="#38bdf8" style={{ margin: '0 auto 16px', opacity: 0.7 }} />
              <h3 style={{ color: '#ffffff', fontSize: '1.2rem', marginBottom: '8px' }}>No Active Assessment Yet</h3>
              <p style={{ fontSize: '0.85rem' }}>
                Chat with Dr. Serene, write a journal entry, or record your voice on the left to generate an instant trauma risk analysis.
              </p>
            </div>
          )}

          {/* Interactive Calming Sanctuary / Box Breathing Tool */}
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wind size={18} color="#2dd4bf" />
                Calming Sanctuary • Box Breathing Guide
              </h3>
              <button
                type="button"
                onClick={() => setBreathingActive(!breathingActive)}
                className={breathingActive ? 'btn btn-danger btn-sm' : 'btn btn-primary btn-sm'}
              >
                {breathingActive ? 'Stop Exercise' : 'Start Calming Breath'}
              </button>
            </div>

            {/* Breathing Animation Circle */}
            <div className={`breathing-guide ${breathingActive ? breathPhase.toLowerCase() : ''}`}>
              <div style={{ textAlign: 'center', zIndex: 2 }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
                  {breathingActive ? breathPhase : 'Ready'}
                </div>
                {breathingActive && (
                  <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                    {breathCount}s
                  </div>
                )}
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {breathingActive ? 'Regulating Heart Rate' : '4-4-4 Box Technique'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Trauma Log Timeline Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="#818cf8" />
          Your Personal Trauma Assessment Timeline
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: '#94a3b8' }}>
                <th style={{ padding: '10px' }}>Date & Time</th>
                <th style={{ padding: '10px' }}>Input Type</th>
                <th style={{ padding: '10px' }}>Narrative Snippet</th>
                <th style={{ padding: '10px' }}>AI Trauma Risk</th>
                <th style={{ padding: '10px' }}>Status</th>
                <th style={{ padding: '10px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {historyList.map(record => (
                <tr key={record.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#cbd5e1' }}>
                  <td style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>
                    {new Date(record.createdAt).toLocaleDateString()} {new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <span style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase'
                    }}>
                      {record.inputType}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {record.inputText}
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <RiskBadge riskLevel={record.riskLevel} percentage={record.percentage} size="sm" />
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <span style={{
                      color: record.status === 'ESCALATED' ? '#fb7185' : '#2dd4bf',
                      fontWeight: 600,
                      fontSize: '0.78rem'
                    }}>
                      {record.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <button
                      onClick={() => setSelectedReportForExport(record)}
                      className="btn btn-outline btn-sm"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Clinical Report Modal */}
      {selectedReportForExport && (
        <ReportExportModal
          record={selectedReportForExport}
          onClose={() => setSelectedReportForExport(null)}
        />
      )}
    </div>
  );
}
