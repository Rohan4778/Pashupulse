import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Volume2,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Radio,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { ivrApi, IVRSessionResponseData } from '../services/api/ivrApi';
import { smsApi, SmsResponseData, SmsOutboxRecord } from '../services/api/smsApi';

interface DemoFarmer {
  name: string;
  phone: string;
  village: string;
  animals: string;
}

const DEMO_FARMERS: DemoFarmer[] = [
  {
    name: 'Ramesh Patil',
    phone: '9876543210',
    village: 'Shirwal, Satara',
    animals: 'Gauri (Cow), Laxmi (Buffalo), Sonu (Goat)',
  },
  {
    name: 'Santosh Jadhav',
    phone: '9876543220',
    village: 'Malkapur, Satara',
    animals: 'Bheema (Khillari Bull)',
  },
];

export const IvrSimulatorPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'IVR' | 'SMS'>('IVR');

  // Selected Farmer Context
  const [selectedFarmerPhone, setSelectedFarmerPhone] = useState<string>('9876543210');
  const [customPhone, setCustomPhone] = useState<string>('');
  const activePhone = customPhone.trim() ? customPhone.trim() : selectedFarmerPhone;

  // IVR Call State
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [session, setSession] = useState<IVRSessionResponseData | null>(null);
  const [callLog, setCallLog] = useState<{ step: string; prompt: string; input?: string }[]>([]);
  const [ivrLoading, setIvrLoading] = useState<boolean>(false);
  const [ivrError, setIvrError] = useState<string | null>(null);

  // Call timer interval
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isCalling && !session?.callEnded) {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isCalling, session?.callEnded]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 1. IVR Handlers
  const handleStartCall = async (preselectedLang?: string) => {
    setIvrLoading(true);
    setIvrError(null);
    setCallDuration(0);
    setCallLog([]);

    try {
      const res = await ivrApi.startSession({
        callerPhone: activePhone,
        language: preselectedLang,
      });

      if (res.success && res.data) {
        setSession(res.data);
        setIsCalling(true);
        setCallLog([
          {
            step: res.data.currentState,
            prompt: res.data.promptText,
          },
        ]);
      } else {
        setIvrError(res.message || 'Failed to initiate IVR call');
      }
    } catch (err: any) {
      setIvrError(err?.message || 'Network error connecting to IVR gateway');
    } finally {
      setIvrLoading(false);
    }
  };

  const handleKeyPress = async (digit: string) => {
    if (!session || !isCalling || session.callEnded || ivrLoading) return;

    setIvrLoading(true);
    setIvrError(null);

    try {
      const res = await ivrApi.processInput({
        sessionId: session.sessionId,
        input: digit,
      });

      if (res.success && res.data) {
        setSession(res.data);
        setCallLog((prev) => [
          ...prev,
          {
            step: res.data.currentState,
            prompt: res.data.promptText,
            input: digit,
          },
        ]);
      }
    } catch (err: any) {
      setIvrError(err?.message || 'Error processing DTMF input');
    } finally {
      setIvrLoading(false);
    }
  };

  const handleEndCall = async () => {
    if (session && isCalling) {
      try {
        await ivrApi.endSession(session.sessionId);
      } catch (err) {
        console.warn('Failed to cleanly terminate call:', err);
      }
    }
    setIsCalling(false);
    if (session) {
      setSession({ ...session, callEnded: true, currentState: 'COMPLETED' });
    }
  };

  const handleResetSimulator = () => {
    setIsCalling(false);
    setSession(null);
    setCallLog([]);
    setCallDuration(0);
    setIvrError(null);
  };

  // 2. SMS Fallback State & Handlers
  const [smsText, setSmsText] = useState<string>('REPORT anm_1 FEVER SKIN');
  const [smsHistory, setSmsHistory] = useState<
    { sender: 'USER' | 'SYSTEM'; text: string; time: string; status?: string; caseNumber?: string }[]
  >([
    {
      sender: 'SYSTEM',
      text: 'PashuPulse SMS Gateway Operational. Send REPORT <ANIMAL> <SYMPTOMS> or STATUS <CASE_ID>.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [smsLoading, setSmsLoading] = useState<boolean>(false);
  const [outboxRecords, setOutboxRecords] = useState<SmsOutboxRecord[]>([]);

  const loadOutbox = async () => {
    try {
      const res = await smsApi.getOutbox();
      if (res.success && res.data) {
        setOutboxRecords(res.data);
      }
    } catch (err) {
      console.warn('Failed to load SMS outbox:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'SMS') {
      loadOutbox();
    }
  }, [activeTab]);

  const handleSendSms = async (overrideText?: string) => {
    const textToSend = (overrideText || smsText).trim();
    if (!textToSend || smsLoading) return;

    setSmsLoading(true);
    const msgId = `msg_${Date.now().toString().substring(7)}`;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Add user message to chat history
    setSmsHistory((prev) => [
      ...prev,
      {
        sender: 'USER',
        text: textToSend,
        time: timeNow,
      },
    ]);

    try {
      const res = await smsApi.sendIncomingSms({
        messageId: msgId,
        senderPhone: activePhone,
        messageText: textToSend,
      });

      if (res.success && res.data) {
        const reply: SmsResponseData = res.data;
        setSmsHistory((prev) => [
          ...prev,
          {
            sender: 'SYSTEM',
            text: reply.responseText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: reply.status,
            caseNumber: reply.caseNumber,
          },
        ]);
        loadOutbox();
      }
    } catch (err: any) {
      setSmsHistory((prev) => [
        ...prev,
        {
          sender: 'SYSTEM',
          text: 'Error processing SMS: ' + (err?.message || 'Network error'),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'ERROR',
        },
      ]);
    } finally {
      setSmsLoading(false);
    }
  };

  const keypadButtons = [
    { digit: '1', sub: '' },
    { digit: '2', sub: 'ABC' },
    { digit: '3', sub: 'DEF' },
    { digit: '4', sub: 'GHI' },
    { digit: '5', sub: 'JKL' },
    { digit: '6', sub: 'MNO' },
    { digit: '7', sub: 'PQRS' },
    { digit: '8', sub: 'TUV' },
    { digit: '9', sub: 'WXYZ' },
    { digit: '*', sub: '' },
    { digit: '0', sub: '+' },
    { digit: '#', sub: '' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900">
                  IVR Voice Helpline & SMS Fallback
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                  Telecom-Ready Provider Abstraction
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">
                Universal reporting for smallholder farmers with feature phones or low-connectivity 2G networks.
              </p>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center p-1 bg-gray-100 rounded-2xl border border-gray-200 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setActiveTab('IVR')}
              className={`px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all ${
                activeTab === 'IVR'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Voice IVR Simulator</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('SMS')}
              className={`px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all ${
                activeTab === 'SMS'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Structured SMS Fallback</span>
            </button>
          </div>
        </div>

        {/* Farmer Caller Selection Context */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {DEMO_FARMERS.map((f) => (
            <button
              key={f.phone}
              type="button"
              onClick={() => {
                setSelectedFarmerPhone(f.phone);
                setCustomPhone('');
              }}
              className={`p-3.5 rounded-2xl text-left border transition-all ${
                activePhone === f.phone
                  ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
                  : 'bg-gray-50/70 border-gray-200 hover:bg-gray-100/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-extrabold text-xs text-gray-900">{f.name}</div>
                <div className="text-[10px] font-mono text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md font-bold">
                  {f.phone}
                </div>
              </div>
              <div className="text-[11px] text-gray-500 mt-1">{f.village}</div>
              <div className="text-[10px] text-gray-400 mt-0.5 truncate">{f.animals}</div>
            </button>
          ))}

          {/* Custom Phone Input */}
          <div className="p-3.5 rounded-2xl bg-gray-50/70 border border-gray-200 flex flex-col justify-between">
            <div className="text-xs font-bold text-gray-700">Custom Caller Phone</div>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={customPhone}
                onChange={(e) => setCustomPhone(e.target.value)}
                className="w-full text-xs font-mono px-3 py-1.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
              />
            </div>
            <div className="text-[10px] text-gray-400 mt-1">Simulates any rural caller CLI number</div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: IVR VOICE CALL SIMULATOR */}
      {/* ========================================================================= */}
      {activeTab === 'IVR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Feature Phone Dialpad Simulation (5 Cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[340px] bg-slate-900 rounded-[42px] p-5 shadow-2xl border-4 border-slate-700 space-y-4 text-white">
              {/* Phone Speaker & Status Bar */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 pt-1 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>BSNL Voice 2G</span>
                </div>
                <div className="font-mono text-emerald-400 font-extrabold">
                  {isCalling ? formatTimer(callDuration) : '00:00'}
                </div>
              </div>

              {/* Phone Display Screen */}
              <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 min-h-[160px] flex flex-col justify-between space-y-2 shadow-inner">
                {isCalling ? (
                  <>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-1.5">
                      <div className="flex items-center gap-1 text-emerald-400 font-bold">
                        <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                        <span>Helpline 1800-PASHU</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold bg-slate-800 px-2 py-0.5 rounded text-amber-300">
                        {session?.currentState || 'CALLING'}
                      </span>
                    </div>

                    {/* Live Audio Prompt Text */}
                    <div className="text-xs text-slate-200 leading-relaxed font-medium overflow-y-auto max-h-[95px] pr-1">
                      {session?.promptText || 'Connecting to PashuPulse voice server...'}
                    </div>

                    {/* Allowed Inputs Indicator */}
                    {session && session.allowedInputs.length > 0 && !session.callEnded && (
                      <div className="flex items-center gap-1.5 text-[10px] text-amber-400 bg-amber-950/40 px-2 py-1 rounded-lg border border-amber-800/40">
                        <span className="font-bold">Keys:</span>
                        <span className="font-mono font-bold">
                          [ {session.allowedInputs.join(' | ')} ]
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-6 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-slate-300">Helpline Ready</div>
                    <div className="text-[11px] font-mono text-emerald-400">Calling as: {activePhone}</div>
                  </div>
                )}
              </div>

              {/* DTMF Keypad (1-9, *, 0, #) */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {keypadButtons.map((btn) => {
                  const isAllowed = session?.allowedInputs?.includes(btn.digit) && isCalling && !session.callEnded;
                  return (
                    <button
                      key={btn.digit}
                      type="button"
                      disabled={!isCalling || session?.callEnded || ivrLoading}
                      onClick={() => handleKeyPress(btn.digit)}
                      className={`h-14 rounded-2xl flex flex-col items-center justify-center transition-all active:scale-95 ${
                        isAllowed
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 ring-2 ring-amber-300 shadow-md animate-pulse'
                          : 'bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200'
                      }`}
                    >
                      <span className="text-lg font-black leading-none">{btn.digit}</span>
                      {btn.sub && <span className="text-[9px] font-semibold text-slate-400">{btn.sub}</span>}
                    </button>
                  );
                })}
              </div>

              {/* Call Controls (Start / End / Redial) */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {!isCalling ? (
                  <button
                    type="button"
                    disabled={ivrLoading}
                    onClick={() => handleStartCall()}
                    className="col-span-2 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-98"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Start Simulated Call</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleEndCall}
                      className="py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <PhoneOff className="w-4 h-4" />
                      <span>End Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetSimulator}
                      className="py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Redial / New</span>
                    </button>
                  </>
                )}
              </div>

              {/* Quick Language Start Shortcuts */}
              {!isCalling && (
                <div className="flex items-center justify-between text-[11px] pt-1 text-slate-400 border-t border-slate-800">
                  <span>Direct Lang:</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStartCall('mr')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                    >
                      मराठी
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartCall('hi')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                    >
                      हिंदी
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartCall('en')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                    >
                      EN
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Surveillance Pipeline Inspector (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Live Case Receipt (Rendered upon Call Completion) */}
            {session?.caseNumber && (
              <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-5 space-y-4 shadow-sm animate-in fade-in duration-300">
                <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    <div>
                      <div className="text-sm font-black text-gray-900">
                        Authoritative Case Generated from Voice IVR
                      </div>
                      <div className="text-xs text-gray-500">
                        Persisted in Central PostgreSQL & Routed to Surveillance Case Queue
                      </div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl text-xs font-black bg-red-100 text-red-800 border border-red-300 uppercase">
                    {session.priority || 'URGENT'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-emerald-100">
                    <div className="text-gray-400 text-[10px] font-bold">CASE NUMBER</div>
                    <div className="font-mono font-black text-emerald-800 text-sm">{session.caseNumber}</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-emerald-100">
                    <div className="text-gray-400 text-[10px] font-bold">TRIAGE SCORE</div>
                    <div className="font-extrabold text-gray-900 text-sm">{session.riskScore || 85}/100</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-emerald-100">
                    <div className="text-gray-400 text-[10px] font-bold">ANIMAL</div>
                    <div className="font-bold text-gray-800 truncate">{session.selectedAnimalName || 'Selected'}</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-emerald-100">
                    <div className="text-gray-400 text-[10px] font-bold">ASSIGNED VET</div>
                    <div className="font-bold text-gray-800 truncate">{session.assignedDoctor || 'Dr. Sunita Deshmukh'}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-emerald-800 font-medium">
                    Idempotency Key: <code className="font-mono font-bold">ivr-{session.callId}</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/farmer/cases')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <span>View in Case Register</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Call State Machine Tracker */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-medium" />
                  <span className="text-sm font-bold text-gray-900">
                    IVR Finite State Machine & Pipeline Steps
                  </span>
                </div>
                <span className="text-xs font-mono text-gray-400">
                  {session ? `Session: ${session.sessionId}` : 'No active call'}
                </span>
              </div>

              {/* State Progress Pills */}
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                {[
                  'START',
                  'LANGUAGE_SELECTION',
                  'MAIN_MENU',
                  'ANIMAL_SELECTION',
                  'SYMPTOM_SELECTION',
                  'CONFIRMATION',
                  'COMPLETED',
                ].map((st) => {
                  const isCurrent = session?.currentState === st;
                  const isPassed = callLog.some((l) => l.step === st);
                  return (
                    <span
                      key={st}
                      className={`px-3 py-1 rounded-full transition-all border ${
                        isCurrent
                          ? 'bg-amber-500 text-slate-950 font-black border-amber-600 shadow-sm animate-pulse'
                          : isPassed
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-gray-100 text-gray-400 border-gray-200'
                      }`}
                    >
                      {st}
                    </span>
                  );
                })}
              </div>

              {/* Call Log / Transcript */}
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {callLog.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400">
                    Click "Start Simulated Call" on the dialpad to begin the interactive voice flow.
                  </div>
                ) : (
                  callLog.map((entry, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl border border-gray-100 bg-gray-50/80 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-extrabold text-brand-deep">{entry.step}</span>
                        {entry.input && (
                          <span className="font-mono bg-slate-800 text-amber-400 font-bold px-2 py-0.5 rounded">
                            DTMF Input: [{entry.input}]
                          </span>
                        )}
                      </div>
                      <div className="text-gray-700 leading-relaxed font-medium">{entry.prompt}</div>
                    </div>
                  ))
                )}
              </div>

              {ivrError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{ivrError}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: STRUCTURED SMS FALLBACK SIMULATOR */}
      {/* ========================================================================= */}
      {activeTab === 'SMS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: SMS Conversation Sandbox (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-brand-medium" />
                <div>
                  <h2 className="text-sm font-bold text-gray-900">SMS Chat Sandbox</h2>
                  <p className="text-[11px] text-gray-500">Virtual Shortcode: 56161 (PashuPulse SMS Gateway)</p>
                </div>
              </div>
              <span className="text-xs font-mono bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                CLI: {activePhone}
              </span>
            </div>

            {/* Quick Command Preset Buttons */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-gray-500">Quick Command Presets:</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSendSms('REPORT anm_1 FEVER SKIN')}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-xs font-bold transition-all"
                >
                  REPORT anm_1 FEVER SKIN
                </button>
                <button
                  type="button"
                  onClick={() => handleSendSms('REPORT anm_4 FEVER NOT_EATING')}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-xs font-bold transition-all"
                >
                  REPORT anm_4 FEVER NOT_EATING
                </button>
                <button
                  type="button"
                  onClick={() => handleSendSms('STATUS CAS-1055')}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-xs font-bold transition-all"
                >
                  STATUS CAS-1055
                </button>
                <button
                  type="button"
                  onClick={() => handleSendSms('HELP')}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-xs font-bold transition-all"
                >
                  HELP
                </button>
              </div>
            </div>

            {/* Chat History Thread */}
            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 min-h-[320px] max-h-[380px] overflow-y-auto space-y-3 shadow-inner text-xs">
              {smsHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex ${item.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 space-y-1 shadow-sm ${
                      item.sender === 'USER'
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-75 gap-2">
                      <span className="font-bold">{item.sender === 'USER' ? activePhone : 'PashuPulse Gateway'}</span>
                      <span>{item.time}</span>
                    </div>
                    <div className="leading-relaxed font-medium">{item.text}</div>
                    {item.caseNumber && (
                      <div className="mt-1 pt-1 border-t border-slate-700 text-[11px] font-bold text-amber-300">
                        Generated Case: #{item.caseNumber}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input & Send Form */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder="REPORT <ANIMAL_ID> <SYMPTOMS> or STATUS <CASE_ID>"
                className="flex-1 px-4 py-3 text-xs font-mono font-bold bg-gray-50 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendSms();
                }}
              />
              <button
                type="button"
                disabled={smsLoading || !smsText.trim()}
                onClick={() => handleSendSms()}
                className="py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{smsLoading ? 'Sending...' : 'Send SMS'}</span>
              </button>
            </div>
          </div>

          {/* Right: SMS Outbox & Gateway Specifications (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Outbox Log Card */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-medium" />
                  <span className="text-sm font-bold text-gray-900">
                    Dispatched SMS Outbox ({outboxRecords.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={loadOutbox}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                {outboxRecords.length === 0 ? (
                  <div className="text-xs text-gray-400 py-6 text-center">
                    No outbound SMS messages dispatched yet.
                  </div>
                ) : (
                  outboxRecords.map((msg) => (
                    <div
                      key={msg.messageId}
                      className="p-3 rounded-xl border border-gray-100 bg-gray-50/80 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between text-[10px] text-gray-500">
                        <span className="font-mono font-bold">To: {msg.recipientPhone}</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="text-gray-800 font-medium">{msg.messageText}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Grammar & Invariant Guide */}
            <div className="bg-slate-900 text-white rounded-3xl p-5 space-y-3 text-xs shadow-md">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>SMS Gateway Pipeline Rules</span>
              </div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
                <li>
                  <strong className="text-white">Strict Ownership Check:</strong> Animal ID/Tag is verified against caller phone; reporting for unauthorized animals returns <code className="text-rose-400 font-mono">REJECTED</code>.
                </li>
                <li>
                  <strong className="text-white">Server-Side Idempotency:</strong> Identical SMS message IDs are checked via <code className="text-amber-300 font-mono">client_report_id</code> to guarantee zero duplicate cases.
                </li>
                <li>
                  <strong className="text-white">Single Triage Engine:</strong> Dispatches directly into <code className="text-emerald-400 font-mono">DiseaseReportService</code> $\rightarrow$ <code className="text-emerald-400 font-mono">DeterministicTriageEngine</code>.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
