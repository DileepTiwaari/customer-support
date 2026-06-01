import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clipboard,
  Download,
  FileText,
  Gauge,
  Globe2,
  Mic,
  MicOff,
  Plus,
  RefreshCcw,
  Send,
  ShieldAlert,
  Sparkles,
  UserRound,
  Volume2,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSpeech, speak } from '../hooks/useSpeech';
import { sendMessage } from '../services/api';

const lightThemes = [
  {
    glow: 'rgba(58, 92, 255, 0.28)',
    edge: 'rgba(35, 211, 255, 0.12)',
    accent: '#79a8ff',
  },
  {
    glow: 'rgba(33, 214, 164, 0.24)',
    edge: 'rgba(178, 255, 112, 0.10)',
    accent: '#5ff0c8',
  },
  {
    glow: 'rgba(174, 99, 255, 0.24)',
    edge: 'rgba(255, 106, 193, 0.10)',
    accent: '#c49cff',
  },
  {
    glow: 'rgba(255, 174, 66, 0.20)',
    edge: 'rgba(255, 106, 89, 0.10)',
    accent: '#ffd37a',
  },
];

const starterPrompts = [
  'Order / Shipping Issues',
  'Technical / Product Issues',
  'Payment failed',
  'Reset password',
  'Talk to agent',
];

export function VoiceConsole() {
  const [message, setMessage] = useState('');
  const [interim, setInterim] = useState('');
  const [turns, setTurns] = useState([]);
  const [state, setState] = useState({ emotion: 'neutral', language: 'English', confidence: 0, intent: 'ready' });
  const [actions, setActions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [autoListen, setAutoListen] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [themeIndex, setThemeIndex] = useState(0);
  const sessionId = useRef(crypto.randomUUID());
  const lastPrompt = useRef('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setThemeIndex((index) => (index + 1) % lightThemes.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSpeech = useCallback((text, isFinal) => {
    setInterim(text);
    if (isFinal) {
      setMessage(text);
      setInterim('');
    }
  }, []);

  const speech = useSpeech({ onResult: handleSpeech });
  const theme = lightThemes[themeIndex];

  async function submit(text = message) {
    const clean = text.trim();
    if (!clean || loading) return;
    lastPrompt.current = clean;
    setLoading(true);
    setTurns((items) => [...items, { role: 'customer', content: clean }]);
    setMessage('');
    try {
      const data = await sendMessage({
        message: clean,
        session_id: sessionId.current,
        customer_id: 'demo-customer-101',
        auto_listen: autoListen,
        low_bandwidth: lowBandwidth,
      });
      setTurns(data.transcript);
      setState({ emotion: data.emotion, language: data.language_label, confidence: data.confidence, intent: data.intent });
      setActions(data.actions);
      setSummary(data.summary);
      setDetailsOpen(true);
      setSpeaking(true);
      speak(data.reply, data.language);
      window.setTimeout(() => setSpeaking(false), Math.min(6000, data.reply.length * 42));
      if (autoListen) window.setTimeout(() => speech.start(), 900);
    } catch {
      setTurns((items) => [
        ...items,
        { role: 'assistant', content: 'I could not reach the backend. Please check that the API server is running on port 8000.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const transcriptText = useMemo(() => turns.map((turn) => `${turn.role}: ${turn.content}`).join('\n'), [turns]);
  const hasConversation = turns.length > 0;
  const confidence = Math.round((state.confidence || 0) * 100);

  function downloadTranscript() {
    const blob = new Blob([transcriptText || 'No transcript yet.'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'auralis-support-transcript.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyTranscript() {
    try {
      await navigator.clipboard.writeText(transcriptText || '');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1300);
    } catch {
      downloadTranscript();
    }
  }

  function useSuggestion(label) {
    const prompts = {
      'Order / Shipping Issues': 'Order / Shipping Issues',
      'Technical / Product Issues': 'Technical / Product Issues',
      'Payment failed': 'My payment failed but money was deducted. I need help now.',
      'Reset password': 'I am locked out of my account and need password reset.',
      'Talk to agent': 'I want to talk to a human agent.',
    };
    setMessage(prompts[label] || label);
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#090a0d]"
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{
          background: `radial-gradient(ellipse 82% 68% at 50% 50%, ${theme.glow} 0%, transparent 58%), radial-gradient(ellipse 50% 45% at 28% 20%, ${theme.edge} 0%, transparent 58%)`,
        }}
        transition={{ duration: 4.8, ease: 'easeInOut' }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.035),transparent_24%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-white/50">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink">
              <Sparkles size={16} />
            </span>
            Auralis Customer Agent
          </div>
          <div className="flex items-center gap-2">
            <IconToggle active={autoListen} onClick={() => setAutoListen((value) => !value)} icon={Volume2} label="Auto listen" />
            <IconToggle active={lowBandwidth} onClick={() => setLowBandwidth((value) => !value)} icon={Zap} label="Lite" />
            <button
              onClick={() => setDetailsOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.055] text-white/70 transition hover:text-white"
              title="Case details"
            >
              <FileText size={16} />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          {!hasConversation ? (
            <EmptyState onSuggestion={useSuggestion} />
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto pb-6 thin-scrollbar">
              <div className="mx-auto flex max-w-3xl flex-col gap-5">
                <AnimatePresence initial={false}>
                  {turns.map((turn, index) => (
                    <MessageBubble key={`${turn.timestamp || index}-${turn.role}`} turn={turn} />
                  ))}
                </AnimatePresence>
                {loading && <ThinkingRow accent={theme.accent} />}
                {interim && <div className="self-end rounded-3xl bg-white px-4 py-2 text-sm text-ink">{interim}</div>}
              </div>
            </div>
          )}

          <div className="mx-auto w-full max-w-3xl">
            <SuggestionRow onSuggestion={useSuggestion} />
            <Composer
              message={message}
              setMessage={setMessage}
              loading={loading}
              listening={speech.listening}
              speechSupported={speech.supported}
              onMic={speech.listening ? speech.stop : speech.start}
              onSubmit={submit}
              accent={theme.accent}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
              <div className="flex flex-wrap items-center gap-2">
                <StateChip icon={ShieldAlert} label={state.emotion} />
                <StateChip icon={Globe2} label={state.language} />
                <StateChip icon={Gauge} label={`${confidence}%`} />
              </div>
              <div className="flex items-center gap-1">
                <ToolButton onClick={copyTranscript} icon={Clipboard} label={copied ? 'Copied' : 'Copy'} disabled={!transcriptText} />
                <ToolButton onClick={downloadTranscript} icon={Download} label="Export" />
                <ToolButton onClick={() => lastPrompt.current && submit(lastPrompt.current)} icon={RefreshCcw} label="Retry" disabled={!lastPrompt.current || loading} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <DetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        state={state}
        actions={actions}
        summary={summary}
        listening={speech.listening}
        speaking={speaking}
        loading={loading}
        speechSupported={speech.supported}
      />
    </div>
  );
}

function EmptyState({ onSuggestion }) {
  return (
    <div className="grid flex-1 place-items-center pb-12 pt-8 text-center">
      <div className="w-full">
        <h1 className="text-3xl font-medium tracking-tight text-white md:text-5xl">
          What can I help with?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/50">
          Start with a customer issue. The agent will detect emotion, intent, language, workflow actions, and escalation risk.
        </p>
        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => onSuggestion(prompt)}
              className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-2 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <Plus size={14} className="mr-1 inline" />
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SuggestionRow({ onSuggestion }) {
  return (
    <div className="mb-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {starterPrompts.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSuggestion(prompt)}
          className="shrink-0 rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

function Composer({ message, setMessage, loading, listening, speechSupported, onMic, onSubmit, accent }) {
  return (
    <div className="flex min-h-16 items-end gap-2 rounded-[2rem] border border-white/10 bg-[#1d1d1f]/92 p-2 shadow-[0_22px_80px_rgba(0,0,0,0.34)] backdrop-blur-xl">
      <button
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        title="Add context"
        type="button"
      >
        <Plus size={23} />
      </button>
      <textarea
        className="max-h-36 min-h-12 flex-1 resize-none bg-transparent px-1 py-3 text-base leading-6 text-white outline-none placeholder:text-white/40"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Ask Auralis"
        rows={1}
      />
      <button
        onClick={onMic}
        disabled={!speechSupported}
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition ${
          listening ? 'bg-coral text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
        } disabled:opacity-35`}
        title={listening ? 'Stop listening' : 'Start voice input'}
        type="button"
      >
        {listening ? <MicOff size={19} /> : <Mic size={19} />}
      </button>
      <button
        onClick={() => onSubmit()}
        disabled={!message.trim() || loading}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-ink transition disabled:cursor-not-allowed disabled:opacity-35"
        style={{ backgroundColor: message.trim() ? accent : 'rgba(255,255,255,.22)' }}
        title="Send"
        type="button"
      >
        <Send size={19} />
      </button>
    </div>
  );
}

function MessageBubble({ turn }) {
  const isCustomer = turn.role === 'customer';
  const Icon = isCustomer ? UserRound : Bot;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isCustomer ? 'flex-row-reverse' : ''}`}
    >
      <span className={`mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full ${isCustomer ? 'bg-white text-ink' : 'bg-white/10 text-white'}`}>
        <Icon size={16} />
      </span>
      <div className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm leading-6 ${isCustomer ? 'bg-white text-ink' : 'bg-white/[0.065] text-white/80'}`}>
        {turn.content}
      </div>
    </motion.div>
  );
}

function ThinkingRow({ accent }) {
  return (
    <div className="flex items-center gap-3 text-sm text-white/50">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
        <Bot size={16} />
      </span>
      <span className="flex items-center gap-2">
        Thinking
        <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ backgroundColor: accent }} />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/50 [animation-delay:140ms]" />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40 [animation-delay:280ms]" />
      </span>
    </div>
  );
}

function DetailsDrawer({ open, onClose, state, actions, summary, listening, speaking, loading, speechSupported }) {
  const confidence = Math.round((state.confidence || 0) * 100);

  return (
    <div
      className={`fixed right-4 top-4 z-30 w-[min(380px,calc(100vw-2rem))] rounded-3xl border border-white/10 bg-[#111318]/95 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
        open ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-8 opacity-0'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-white/40">Live details</p>
          <h2 className="text-lg font-semibold">Case intelligence</h2>
        </div>
        <button onClick={onClose} className="rounded-full px-3 py-1 text-sm text-white/60 hover:bg-white/10 hover:text-white">Close</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <DetailTile icon={ShieldAlert} label="Emotion" value={state.emotion} />
        <DetailTile icon={Globe2} label="Language" value={state.language} />
        <DetailTile icon={Gauge} label="Confidence" value={`${confidence}%`} />
        <DetailTile icon={Volume2} label="Voice" value={listening ? 'Listening' : speaking ? 'Speaking' : speechSupported ? 'Ready' : 'Type mode'} />
      </div>
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 size={16} className="text-lime" />
          Actions
        </div>
        {actions.length ? (
          <div className="space-y-2">
            {actions.map((action, index) => (
              <div key={`${action.type}-${index}`} className="rounded-xl bg-black/25 px-3 py-2 text-sm text-white/75">
                {action.label}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-white/50">No action yet. Send a customer issue first.</p>
        )}
      </div>
      <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <FileText size={16} className="text-gold" />
          Summary
        </div>
        {summary ? (
          <div className="space-y-2 text-sm leading-6 text-white/70">
            <p>{summary.issue}</p>
            <p>{summary.follow_up}</p>
          </div>
        ) : (
          <p className="text-sm leading-6 text-white/50">Summary appears after the first response.</p>
        )}
      </div>
      {loading && <p className="mt-3 text-xs text-white/40">Generating backend response...</p>}
    </div>
  );
}

function IconToggle({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex h-9 items-center gap-2 rounded-full border px-3 text-xs transition ${
        active ? 'border-cyan/30 bg-cyan/10 text-cyan' : 'border-white/10 bg-white/[0.055] text-white/60 hover:text-white'
      }`}
      title={label}
    >
      <Icon size={15} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function StateChip({ icon: Icon, label }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1.5 capitalize text-white/60">
      <Icon size={13} />
      {label}
    </span>
  );
}

function ToolButton({ onClick, icon: Icon, label, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-1 rounded-full px-2 py-1.5 text-white/50 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
      type="button"
    >
      <Icon size={13} />
      {label}
    </button>
  );
}

function DetailTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-white/40">
        <Icon size={14} />
        {label}
      </div>
      <p className="truncate text-sm font-semibold capitalize text-white">{value}</p>
    </div>
  );
}
