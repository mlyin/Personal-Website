'use strict';
// Client-side interactive sandbox for myvoiceclanker.
// Faithful to ~/voice-agent (GPT-Live 1.1 + gpt-6-luna delegation backend + Inbound Receptionist).
// Zero network requests, zero real phone calls, zero API keys.

const $ = (id) => document.getElementById(id);
const el = (tag, text, className) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (className) n.className = className;
  return n;
};

// Exact 38 built-in voices from app/live_engine.py (OpenAI GPT-Live reference)
const LIVE_VOICES = [
  ['marin', '', '', ''], ['cedar', '', '', ''], ['alloy', '', '', ''], ['ash', '', '', ''],
  ['ballad', '', '', ''], ['coral', '', '', ''], ['echo', '', '', ''], ['sage', '', '', ''],
  ['shimmer', '', '', ''], ['verse', '', '', ''],
  ['gleam', 'English', 'North American', 'feminine'], ['meridian', 'English', 'North American', 'masculine'],
  ['delta', 'English', 'Southern U.S.', 'feminine'], ['cinder', 'English', 'Southern U.S.', 'masculine'],
  ['halo', 'English', 'British', 'feminine'], ['vesper', 'English', 'British', 'masculine'],
  ['willow', 'English', 'Irish', 'feminine'], ['stone', 'English', 'Irish', 'masculine'],
  ['pearl', 'English', 'Australian', 'feminine'], ['quartz', 'English', 'Australian', 'feminine'],
  ['ripple', 'English', 'Australian', 'masculine'], ['beacon', 'English', 'Filipino', 'masculine'],
  ['noeul', 'Korean', '', 'feminine'],
  ['harema', 'Japanese', '', 'feminine'], ['shida', 'Japanese', '', 'masculine'],
  ['brise', 'French', '', 'feminine'], ['sillage', 'French', '', 'masculine'],
  ['nuri', 'German', '', 'feminine'], ['juni', 'German', '', 'feminine'], ['flitz', 'German', '', 'masculine'],
  ['nira', 'Hindi', '', 'feminine'],
  ['luciernaga', 'Spanish', 'Mexican', 'feminine'], ['destello', 'Spanish', 'Mexican', 'masculine'],
  ['calandria', 'Spanish', 'Argentine', 'feminine'], ['compas', 'Spanish', 'Argentine', 'masculine'],
  ['hornero', 'Spanish', 'Argentine', 'masculine'],
  ['bossa', 'Portuguese', 'Brazilian', 'feminine'], ['tempo', 'Portuguese', 'Brazilian', 'masculine']
];

const VOICE_CATALOG = LIVE_VOICES.map(([name, language, region, presentation]) => {
  const title = name.charAt(0).toUpperCase() + name.slice(1);
  const label = !language
    ? title + (name === 'marin' ? ' · API default' : '')
    : [title, language, region, presentation].filter(Boolean).join(' · ');
  return { name, label, language };
});

function voicesForLanguage(language) {
  if (language === 'English') return [];
  return VOICE_CATALOG.filter((v) => v.language === language).map((v) => v.name);
}

const STYLE_PRESETS = {
  casual: 'Relaxed and friendly, like a friend catching up. Use contractions and everyday words. Keep turns short and react naturally to what the other person says.',
  professional: 'Polite, calm and efficient, like a capable personal assistant. Use complete sentences and precise wording, with no slang and no filler.',
  upbeat: 'Warm, bright and energetic. Sound glad to be talking and keep the conversation moving, without overdoing it.'
};

const TASK_TEMPLATES = {
  order: {
    to: '+1 (800) 555-0194',
    task: 'Check the delivery status of my delayed order. Navigate the phone menu to reach customer service, confirm a delivery date, and ask for a free replacement if lost. Do not accept additional charges.',
    facts: 'Name on account: Matthew Yin\nOrder number: 48291\nExpected delivery date: Dec 19, 2026\nLimit: Do not accept store credit or extra fees.',
    minutes: 10,
    greet: false
  },
  refund: {
    to: '+1 (800) 555-0142',
    task: 'Request a refund for an order that arrived damaged. Ask for the refund to the original payment method. Do not accept store credit, fees, or a replacement without checking with me.',
    facts: 'Name on account: Matthew Yin\nOrder number: 77104\nWhat was damaged: Ceramic pour-over kettle arrived cracked.',
    minutes: 10,
    greet: false
  },
  appointment: {
    to: '+1 (212) 555-0166',
    task: 'Ask for available appointment times next week and the total price. Collect the options and report back. Do not book, pay, or agree to any cancellation fees.',
    facts: 'Preferred days and times: Tuesday or Thursday afternoon\nService needed: Annual dental cleaning and exam',
    minutes: 5,
    greet: true
  },
  chat: {
    to: '+1 (212) 555-0101',
    task: 'This is a test call to me, Matthew, the owner of this voice agent. Greet me, say you are my voice agent, and have a relaxed, natural chat. Invite me to interrupt you and talk over you to test barge-in.',
    facts: 'Consenting owner testing his own voice agent. No real account details or identity verification.',
    minutes: 5,
    greet: true
  },
  language: {
    to: '+1 (212) 555-0101',
    task: '',
    facts: 'Consenting owner practising a language with his own voice agent. No real account details or identity verification.',
    minutes: 5,
    greet: true
  },
  voice: {
    to: '+1 (212) 555-0101',
    task: 'This is a short test call to hear the selected OpenAI GPT-Live voice. Confirm audio works both ways and chat naturally in short sentences.',
    facts: 'Consenting owner testing the sound of the voice. No real account details.',
    minutes: 2,
    greet: true
  }
};

const LABELS = {
  connected: 'Connected', dialing: 'Dialing', ringing: 'Ringing', listening: 'Listening',
  speaking: 'Speaking', finished: 'Finished', resolved: 'Resolved',
  partially_resolved: 'Partly resolved', unresolved: 'Unresolved', stopped: 'Stopped',
  ended_by_agent: 'Ended by the assistant', caller_hung_up: 'Caller hung up', example: 'Example'
};

const GOODBYE_RE = /\b(?:good[\s-]?bye|bye(?:[\s-]bye)?|see (?:you|ya)|talk to you (?:later|soon)|take care|have a (?:good|great|nice|wonderful) (?:day|one|night|evening|afternoon|weekend)|hang up|end (?:the|this) call|gotta go|adi[oó]s|au revoir|tsch[uü]ss|sayonara)\b/i;

// ITU-T Q.23 Dual-Tone Multi-Frequency pairs (Hz)
const DTMF_FREQS = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477]
};

// ---- State ----
let audioEnabled = true;
let delegationMode = 'responses';
let simSpeed = 1;
let activeId = null;
let currentCall = null;
let pendingCall = null;
let revealedCall = null;
let liveTimer = null;
let liveRun = null;
let audioCtx = null;

const player = { id: null, url: null };

const state = {
  checks: {
    Twilio: { ok: true, message: 'Connected to Twilio REST API (Voice-capable number +1 (212) 555-0100 active).' },
    'Caller ID': { ok: true, message: 'Verified outbound caller ID +1 (212) 555-0100.' },
    'Call connection': { ok: true, message: 'Public HTTPS/WSS tunnel reachable at sandbox-tunnel.ngrok-free.app.' },
    OpenAI: { ok: true, message: 'OPENAI_API_KEY present; gpt-live-1.1 and gpt-6-luna available.' }
  },
  rx: {
    enabled: true,
    webhookMatches: true,
    number: '+1 (212) 555-0100',
    expectedHost: 'sandbox-tunnel.ngrok-free.app',
    webhookHost: 'sandbox-tunnel.ngrok-free.app',
    usedSecondsToday: 94,
    settings: {
      business_name: 'Riverside Dental',
      description: 'A family dental practice in Manhattan offering routine check-ups, cleanings, and fillings.',
      opening: '',
      hours: 'Monday to Friday, 9 am to 5 pm. Closed on weekends.',
      collect: "The caller's name\nA callback number\nThe reason for calling",
      info: 'Address: 420 West End Ave, Suite 3B, New York, NY.\nRoutine cleaning & exam: $185 for new patients.\nFree patient parking validation in the garage on 80th St.',
      limits: 'Do not quote prices that are not listed above.\nDo not book, change or cancel anything.\nDo not give medical, legal or financial advice.\nTake a message when you are unsure.',
      language: 'English',
      voice: 'default',
      pace: 'normal',
      style: 'Polite, calm, and concise. Complete sentences and no slang.',
      max_minutes: 5,
      daily_cap_minutes: 60,
      allowed_callers: [],
      unavailable_message: 'No one can take your call right now, so please try again later.',
      record: true,
      recorded_notice: true,
      summary: true
    },
    log: []
  },
  calls: []
};

// ---- Helpers ----
function notify(text) {
  $('notice').textContent = text;
  $('notice').hidden = !text;
}
function formatTime(n) {
  const s = Math.max(0, Math.floor(n || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function maskNumber(n) {
  const s = String(n || '').trim();
  if (!s) return 'Unknown number';
  const clean = s.replace(/[^\d+]/g, '');
  if (clean.length <= 6) return '*'.repeat(clean.length);
  return clean.slice(0, 2) + '*'.repeat(clean.length - 6) + clean.slice(-4);
}
function isInbound(call) { return call.direction === 'inbound'; }
function callerText(call) { return revealedCall === call.call_id ? (call.caller || 'Unknown number') : maskNumber(call.caller); }
function makeId() { return Math.random().toString(16).slice(2, 14).padEnd(12, '0'); }
function allLiveReady() { return Object.values(state.checks).every((c) => c.ok); }
function backendCost(u) {
  if (!u) return 0;
  const uncached = Math.max(0, (u.input_tokens || 0) - (u.cached_tokens || 0));
  return (uncached * 0.10 + (u.cached_tokens || 0) * 0.01 + (u.output_tokens || 0) * 0.50) / 1e6;
}
function cleanDigits(val) {
  if (typeof val !== 'string') return { error: 'digits must be a string. Nothing was pressed.' };
  const digits = val.trim().replace(/W/g, 'w');
  if (!digits) return { error: 'digits was empty. Nothing was pressed.' };
  if (digits.length > 20) return { error: 'digits is longer than 20 characters. Nothing was pressed.' };
  if (!/^[0-9*#w]+$/.test(digits)) return { error: 'digits may contain only 0-9, * and #, with w for a half-second wait. Nothing was pressed.' };
  if (!digits.replace(/w/g, '')) return { error: 'digits contained no key. Nothing was pressed.' };
  return { digits };
}

// ---- Web Audio: Live DTMF tones + 8 kHz Stereo WAV Synthesizer ----
function ensureAudioCtx() {
  if (!audioEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playLiveDTMF(digits) {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  let offset = ctx.currentTime + 0.02;
  for (const ch of digits) {
    if (ch === 'w') { offset += 0.5; continue; }
    const pair = DTMF_FREQS[ch];
    if (!pair) continue;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, offset);
    gain.gain.linearRampToValueAtTime(0.09, offset + 0.01);
    gain.gain.setValueAtTime(0.09, offset + 0.13);
    gain.gain.linearRampToValueAtTime(0.001, offset + 0.15);
    gain.connect(ctx.destination);
    for (const freq of pair) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, offset);
      osc.connect(gain);
      osc.start(offset);
      osc.stop(offset + 0.16);
    }
    offset += 0.21;
  }
}

// Generate an authentic 8 kHz 16-bit stereo WAV Blob (Left: other person, Right: assistant + real in-band DTMF)
function buildStereoWav(call) {
  const sampleRate = 8000;
  const duration = Math.max(8, Math.min(90, Math.ceil((call.duration_seconds || 45) + 1)));
  const totalSamples = duration * sampleRate;
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  const shiftSec = ((call.recording?.assistant_shift_ms ?? 140) / 1000);

  // Subtle telephone line floor (-48 dBFS)
  for (let i = 0; i < totalSamples; i++) {
    left[i] = (Math.sin(i * 0.047) * 0.002);
    right[i] = (Math.cos(i * 0.053) * 0.002);
  }

  for (const line of call.transcript || []) {
    const startSec = Math.max(0, line.t || 0);
    if (line.who === 'them' || line.who === 'agent') {
      const target = line.who === 'them' ? left : right;
      const offsetSec = line.who === 'agent' ? Math.max(0, startSec + shiftSec) : startSec;
      const words = Math.max(2, (line.text || '').split(/\s+/).length);
      const durSec = Math.min(6.2, Math.max(1.1, words * 0.26));
      const startIdx = Math.floor(offsetSec * sampleRate);
      const endIdx = Math.min(totalSamples, Math.floor((offsetSec + durSec) * sampleRate));
      const baseF = line.who === 'them' ? 168 : 228;
      for (let i = startIdx; i < endIdx; i++) {
        const localT = (i - startIdx) / sampleRate;
        const syll = Math.max(0, Math.sin(localT * Math.PI * (line.who === 'them' ? 5.2 : 6.1)));
        const env = Math.min(1, localT * 12) * Math.min(1, (endIdx - i) / 400) * (0.28 + 0.72 * Math.pow(syll, 0.7));
        const f = baseF * (1 + 0.08 * Math.sin(localT * 4.2));
        const val = (Math.sin(2 * Math.PI * f * localT) * 0.5 + Math.sin(2 * Math.PI * f * 2.02 * localT) * 0.28 + Math.sin(2 * Math.PI * f * 3.1 * localT) * 0.14) * env * 0.22;
        target[i] = Math.max(-0.95, Math.min(0.95, target[i] + val));
      }
    } else if (line.dtmf) {
      let cur = Math.floor(startSec * sampleRate);
      for (const ch of line.dtmf) {
        if (ch === 'w') { cur += Math.floor(0.5 * sampleRate); continue; }
        const pair = DTMF_FREQS[ch];
        if (!pair) continue;
        const toneLen = Math.floor(0.15 * sampleRate);
        for (let k = 0; k < toneLen && cur + k < totalSamples; k++) {
          const t = k / sampleRate;
          const env = Math.min(1, k / 60) * Math.min(1, (toneLen - k) / 60);
          right[cur + k] = Math.max(-0.95, Math.min(0.95, right[cur + k] + (Math.sin(2 * Math.PI * pair[0] * t) + Math.sin(2 * Math.PI * pair[1] * t)) * 0.24 * env));
        }
        cur += Math.floor(0.21 * sampleRate);
      }
    }
  }

  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = totalSamples * numChannels * bytesPerSample;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let pos = 44;
  for (let i = 0; i < totalSamples; i++) {
    view.setInt16(pos, Math.round(left[i] * 32767), true);
    view.setInt16(pos + 2, Math.round(right[i] * 32767), true);
    pos += 4;
  }
  return { blob: new Blob([buf], { type: 'audio/wav' }), bytes: 44 + dataSize, seconds: duration, left, right, sampleRate };
}

function drawWaveform(call, waveData, currentTimeSec = 0) {
  const canvas = $('waveform-canvas');
  if (!canvas || !waveData) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Midline
  ctx.strokeStyle = 'rgba(108,108,130,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  const bins = 240;
  const step = Math.max(1, Math.floor(waveData.left.length / bins));
  const barW = w / bins;

  for (let b = 0; b < bins; b++) {
    let maxL = 0, maxR = 0;
    const start = b * step;
    for (let k = 0; k < step && start + k < waveData.left.length; k += 8) {
      const vl = Math.abs(waveData.left[start + k]);
      const vr = Math.abs(waveData.right[start + k]);
      if (vl > maxL) maxL = vl;
      if (vr > maxR) maxR = vr;
    }
    const x = b * barW;
    const hL = Math.max(1, Math.min(h / 2 - 4, maxL * (h * 1.65)));
    const hR = Math.max(1, Math.min(h / 2 - 4, maxR * (h * 1.65)));
    ctx.fillStyle = 'rgba(124, 204, 226, 0.85)'; // Left: caller / other person
    ctx.fillRect(x, h / 2 - hL - 1, Math.max(1.5, barW - 1), hL);
    ctx.fillStyle = 'rgba(195, 176, 238, 0.9)'; // Right: assistant
    ctx.fillRect(x, h / 2 + 1, Math.max(1.5, barW - 1), hR);
  }

  // Highlight in-band DTMF moments in amber
  const dur = waveData.seconds || 1;
  for (const line of call.transcript || []) {
    if (line.dtmf) {
      const px = Math.min(w - 6, Math.max(0, (line.t / dur) * w));
      ctx.fillStyle = 'rgba(230, 192, 122, 0.35)';
      ctx.fillRect(px, 0, Math.max(6, (line.dtmf.length * 0.24 / dur) * w), h);
      ctx.fillStyle = '#e6c07a';
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillText('DTMF ' + line.dtmf, Math.min(w - 62, px + 2), 11);
    }
  }

  // Playhead
  if (currentTimeSec > 0) {
    const px = Math.min(w - 1, (currentTimeSec / dur) * w);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

// ---- Seed Sample Calls (fictional 555 numbers, authentic myvoiceclanker reports) ----
function seedCalls() {
  const now = Date.now();
  state.calls = [
    {
      call_id: 'demo7c2a91b4',
      direction: 'outbound',
      engine: 'gpt-live',
      model: 'gpt-live-1.1',
      status: 'finished',
      outcome: 'resolved',
      created_at: new Date(now - 3600 * 1000 * 2).toISOString(),
      to: '+1 (800) 555-0194',
      voice: 'gleam',
      language: 'English',
      pace: 'normal',
      style: STYLE_PRESETS.professional,
      skip_intro: true,
      record: true,
      actions: true,
      has_recording: true,
      recording: { seconds: 54, bytes: 1728044, session_start_ms: 320, assistant_shift_ms: 142 },
      duration_seconds: 54,
      openai: { usage_seconds: 51 },
      task: TASK_TEMPLATES.order.task,
      facts: TASK_TEMPLATES.order.facts,
      summary: 'Navigated the store phone menu by pressing 0 and entering order #48291. Confirmed replacement ships overnight for Friday delivery at $0 additional charge.',
      reference_number: 'RPL-904218',
      follow_up: 'Watch for tracking email by 6:00 PM today.',
      backend: {
        enabled: true,
        model: 'gpt-6-luna',
        mode: 'responses',
        tools: ['press_keys', 'end_call'],
        turns: 3,
        tool_calls: 3,
        usage: { input_tokens: 1840, cached_tokens: 920, output_tokens: 74 },
        estimated_cost_usd: 0.000138,
        cost_note: 'gpt-6-luna ($0.10/1M in, $0.01/1M cached, $0.50/1M out).',
        actions: [
          { tool: 'press_keys', digits: '0', delay_ms: 480 },
          { tool: 'press_keys', digits: '48291#', delay_ms: 530 },
          { tool: 'end_call', reason: 'Both parties said goodbye.', delay_ms: 390 }
        ]
      },
      transcript: [
        { t: 0, who: 'note', text: 'Connected Twilio Media Stream (8 kHz G.711 μ-law) → OpenAI gpt-live-1.1.' },
        { t: 2, who: 'them', text: 'Thank you for calling Northstar Supply. For grooming, press 1. For billing, press 2. For customer service, press 0 or remain on the line.' },
        { t: 9, who: 'note', action: true, dtmf: '0', text: 'Pressed 0. (in-band DTMF · 480 ms delay)' },
        { t: 13, who: 'them', text: 'Please enter your five-digit order number followed by the pound key.' },
        { t: 18, who: 'note', action: true, dtmf: '48291#', text: 'Pressed 48291#. (from facts · 530 ms delay)' },
        { t: 23, who: 'them', text: 'Hi, this is Jordan in customer support. I see order 48291 for Matthew Yin — how can I help?' },
        { t: 28, who: 'agent', text: 'Hi Jordan, I am checking on order 48291. It was expected December 19 and has not arrived yet. Could you confirm the delivery status?' },
        { t: 35, who: 'them', text: 'Looks like the carrier lost the box in transit. I can send out a replacement—', interrupted: false },
        { t: 38, who: 'agent', text: 'Got it — just to double check, would that replacement ship at no additional charge?', interrupted: true },
        { t: 41, who: 'them', text: 'Yes, completely free, arriving Friday. Your reference number is RPL-904218.' },
        { t: 46, who: 'agent', text: 'Perfect, thank you so much Jordan. Have a great afternoon, goodbye!' },
        { t: 50, who: 'them', text: 'You too, goodbye!' },
        { t: 52, who: 'note', action: true, text: 'Ended the call. (goodbye heard 2 s ago · within 30 s safety window)' }
      ],
      protocol_trace: [
        { t: 0.3, kind: 'ok', title: 'session.started', body: 'audio.format = audio/pcmu @ 8000 Hz · voice = gleam · delegation.type = responses (gpt-6-luna, reasoning.effort = none, max_output_tokens = 96)' },
        { t: 8.6, kind: 'dtmf', title: 'session.delegation.created → press_keys("0")', body: 'Cancelled pending Live spoken ack within 800 ms window · clean_digits("0") ok · injected 150 ms dual-tone (941 + 1336 Hz) into μ-law stream & right recording channel · delay_ms = 480' },
        { t: 17.5, kind: 'dtmf', title: 'session.delegation.created → press_keys("48291#")', body: 'Matched order number 48291 from facts (never guessed) · clean_digits("48291#") ok · queued assistant speech cleared before tones · delay_ms = 530' },
        { t: 51.8, kind: 'ok', title: 'session.delegation.created → end_call', body: 'Safety check PASSED (goodbye phrase matched in last 30 s). Waited for playback mark, then sent session.close & hung up Twilio leg.' }
      ]
    },
    {
      call_id: 'inb4e81f2a09',
      direction: 'inbound',
      engine: 'gpt-live',
      model: 'gpt-live-1.1',
      status: 'finished',
      outcome: 'ended_by_agent',
      created_at: new Date(now - 3600 * 1000 * 5).toISOString(),
      caller: '+16465550148',
      to: '+1 (212) 555-0100',
      voice: 'default',
      language: 'English',
      pace: 'normal',
      style: 'Polite, calm, and concise. Complete sentences and no slang.',
      max_minutes: 5,
      record: true,
      actions: true,
      has_recording: true,
      recording: { seconds: 46, bytes: 1472044, session_start_ms: 280, assistant_shift_ms: 118 },
      duration_seconds: 46,
      openai: { usage_seconds: 44 },
      receptionist: {
        business_name: 'Riverside Dental',
        opening: 'Thank you for calling Riverside Dental. How can I help?',
        recorded_notice: true
      },
      task: 'Inbound receptionist for Riverside Dental. Answer from business hours/info, collect caller name, callback number, and reason for calling.',
      summary: 'Answered incoming call, provided weekday hours and new-patient cleaning fee ($185), explained it cannot book directly, and took a callback message.',
      message: {
        status: 'written',
        model: 'gpt-6-luna',
        text: 'Name: Hannah Park\nCallback number: +1 (646) 555-0148\nReason: Wants to book a new-patient dental cleaning next Tuesday afternoon.'
      },
      backend: {
        enabled: true,
        model: 'gpt-6-luna',
        mode: 'responses',
        tools: ['end_call'],
        turns: 1,
        tool_calls: 1,
        usage: { input_tokens: 610, cached_tokens: 0, output_tokens: 28 },
        estimated_cost_usd: 0.000075,
        cost_note: 'Inbound receptionist enables end_call only (keys off unless OPENAI_LIVE_INBOUND_KEYS=true).',
        actions: [{ tool: 'end_call', reason: 'Caller said goodbye after leaving a message.', delay_ms: 340 }]
      },
      transcript: [
        { t: 0, who: 'note', text: 'Inbound gate passed (6/6). Twilio signature & per-call stream token verified.' },
        { t: 1, who: 'agent', text: 'Thank you for calling Riverside Dental. How can I help? This call is being recorded.' },
        { t: 6, who: 'them', text: 'Hi, are you open on Saturdays? And how much is a new-patient cleaning?' },
        { t: 11, who: 'agent', text: 'We are open Monday to Friday, 9 am to 5 pm, and closed on weekends. A routine cleaning and exam for new patients is $185.' },
        { t: 19, who: 'them', text: 'Okay, can you book me for next Tuesday afternoon?' },
        { t: 23, who: 'agent', text: 'I am an AI assistant and cannot book appointments directly, but I can take a message so our desk calls you back. May I have your name?' },
        { t: 30, who: 'them', text: 'Sure, it is Hannah Park, and you can reach me at 646-555-0148.' },
        { t: 36, who: 'agent', text: 'Thanks Hannah — confirming 646-555-0148 for a new-patient cleaning next Tuesday afternoon. Someone will call you back during business hours.' },
        { t: 42, who: 'them', text: 'Sounds good, thanks! Bye.' },
        { t: 44, who: 'agent', text: 'Thank you for calling Riverside Dental. Goodbye!' },
        { t: 45, who: 'note', action: true, text: 'Ended the call. (goodbye heard · summary requested from gpt-6-luna with store=false)' }
      ],
      protocol_trace: [
        { t: 0.1, kind: 'ok', title: 'POST /twilio/voice → 6/6 gate checks passed', body: 'Switch ON · Allowlist open · OPENAI_API_KEY set · No active call · Connections healthy · Daily usage 0:48 / 60:00 min.' },
        { t: 45.2, kind: 'ok', title: 'end_call("Caller said goodbye")', body: 'Inbound tools = [end_call] only. Goodbye window satisfied.' },
        { t: 46.1, kind: 'ok', title: 'POST /v1/responses (gpt-6-luna · store: false)', body: 'Generated 3-line Message card (Name / Callback / Reason) in 410 ms.' }
      ]
    },
    {
      call_id: 'grd91f30c2a8',
      direction: 'outbound',
      engine: 'gpt-live',
      model: 'gpt-live-1.1',
      status: 'finished',
      outcome: 'partially_resolved',
      created_at: new Date(now - 3600 * 1000 * 19).toISOString(),
      to: '+1 (800) 555-0188',
      voice: 'meridian',
      language: 'English',
      pace: 'normal',
      style: '',
      skip_intro: false,
      record: true,
      actions: true,
      has_recording: true,
      recording: { seconds: 42, bytes: 1344044, session_start_ms: 300, assistant_shift_ms: 155 },
      duration_seconds: 42,
      openai: { usage_seconds: 40 },
      task: 'Ask billing why a duplicate $19 charge appeared this month. Do not provide a PIN or card number.',
      facts: 'Name on account: Matthew Yin\nLast 4 digits not provided.',
      summary: 'Refused to guess an unlisted 4-digit PIN (backend returned "No key fits") and blocked a premature end_call mid-conversation so the assistant could ask for a human representative.',
      reference_number: '',
      follow_up: 'Owner needs to supply PIN directly or call back with account verification.',
      backend: {
        enabled: true,
        model: 'gpt-6-luna',
        mode: 'client',
        tools: ['press_keys', 'end_call'],
        turns: 3,
        tool_calls: 2,
        usage: { input_tokens: 1420, cached_tokens: 0, output_tokens: 68 },
        estimated_cost_usd: 0.000176,
        cost_note: 'Client delegation mode (direct HTTPS POST /v1/responses + silent session.thinking.append).',
        actions: [
          { tool: 'none', reason: 'No key fits: 4-digit PIN is not in the facts.', delay_ms: 420 },
          { tool: 'end_call', refused: true, reason: 'No goodbye phrase heard in last 30 s.', delay_ms: 310 },
          { tool: 'end_call', reason: 'Goodbye phrase heard.', delay_ms: 360 }
        ]
      },
      transcript: [
        { t: 0, who: 'note', text: 'Introduction & transcription notice enabled for this call.' },
        { t: 2, who: 'them', text: 'Welcome to Metro Fiber Billing. Please enter your four-digit security PIN on your keypad.' },
        { t: 9, who: 'note', action: true, refused: true, text: 'Could not choose a key: 4-digit security PIN is not in the facts. Nothing was pressed.' },
        { t: 12, who: 'agent', text: 'Representative, please.' },
        { t: 17, who: 'them', text: 'I did not catch your PIN. Please hold while I check options.' },
        { t: 21, who: 'note', action: true, refused: true, text: 'Refused end_call: nobody has said goodbye and the other side is still there. Call continues.' },
        { t: 24, who: 'them', text: 'Hi, this is Sam in billing. Without your PIN I can only email you a verification link.' },
        { t: 30, who: 'agent', text: 'Hello, I am an AI assistant calling for Matthew Yin, and this call is transcribed. Emailing the verification link is great — Matthew will complete it.' },
        { t: 37, who: 'them', text: 'Sent! Anything else? No? Okay, goodbye!' },
        { t: 39, who: 'agent', text: 'Thank you Sam, goodbye.' },
        { t: 41, who: 'note', action: true, text: 'Ended the call. (goodbye heard 2 s ago)' }
      ],
      protocol_trace: [
        { t: 8.7, kind: 'warn', title: 'Delegation #1 → No tool called', body: 'Backend replied: "No key fits: 4-digit security PIN is not in the facts." Returned via silent session.thinking.append; assistant asked for a representative.' },
        { t: 20.9, kind: 'warn', title: 'Delegation #2 → end_call REFUSED by safety rule', body: 'Model requested end_call during hold. No GOODBYE_RE match in last 30 s and silence < 30 s → returned END_CALL_REFUSED; call stayed live.' },
        { t: 40.8, kind: 'ok', title: 'Delegation #3 → end_call ALLOWED', body: 'Matched goodbye phrase in transcript within 30 s window. Hung up cleanly after assistant audio finished.' }
      ]
    }
  ];

  state.rx.log = [
    { at: new Date(now - 3600 * 1000 * 5).toISOString(), caller: '+1******0148', answered: true, call_id: 'inb4e81f2a09', reason_text: 'Answered by the receptionist.' },
    { at: new Date(now - 3600 * 1000 * 8).toISOString(), caller: '+1******0191', answered: false, call_id: null, reason_text: 'Another call was in progress.' }
  ];
}

// ---- Navigation ----
function view(name) {
  document.querySelectorAll('.view').forEach((n) => { n.hidden = n.id !== 'view-' + name; });
  document.querySelectorAll('.nav').forEach((n) => n.classList.toggle('active', n.dataset.view === name));
  const titles = { new: 'New call', history: 'Call history', receptionist: 'Receptionist', connections: 'Connections', call: 'Call details' };
  const bc = $('breadcrumb');
  bc.replaceChildren(document.createTextNode('Workspace '), el('span', '/'), document.createTextNode(' ' + titles[name]));
  if (name !== 'call') $('call-audio').pause();
  if (name === 'history') renderHistory();
  if (name === 'receptionist') renderReceptionist();
  if (name === 'connections') renderConnections();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => view(b.dataset.view)));
$('brand-home').addEventListener('click', (e) => { e.preventDefault(); view('new'); });

$('sound-toggle').addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  $('sound-toggle').setAttribute('aria-pressed', String(audioEnabled));
  $('sound-toggle').replaceChildren(el('span'), document.createTextNode(' Audio: ' + (audioEnabled ? 'On' : 'Off')));
});

// ---- Populate Voice Selectors ----
function fillVoiceSelect(select) {
  select.replaceChildren();
  const def = el('option', 'Default (Marin, the API default)');
  def.value = 'default';
  select.append(def);
  for (const v of VOICE_CATALOG) {
    const o = el('option', v.label);
    o.value = v.name;
    select.append(o);
  }
}

function updateVoiceHelp(languageChanged) {
  const language = $('live-language').value;
  const select = $('live-voice');
  const matches = voicesForLanguage(language);
  const fixed = 'The voice is fixed for the whole call. It cannot be changed by asking during the call.';
  if (languageChanged) {
    const cur = VOICE_CATALOG.find((v) => v.name === select.value);
    if (matches.length && !matches.includes(select.value)) select.value = matches[0];
    else if (!matches.length && cur && cur.language && cur.language !== 'English') select.selectedIndex = 0;
  }
  let text = fixed;
  if (language !== 'English') {
    const names = matches.map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(', ');
    if (matches.length) {
      text = `OpenAI lists ${matches.length === 1 ? 'one ' + language + ' voice: ' : matches.length + ' ' + language + ' voices: '}${names}. `
        + (matches.includes(select.value) ? 'It is selected. ' : `A different voice is selected; it will be asked to speak ${language} and may have an accent. `)
        + fixed;
    } else {
      text = `OpenAI’s voice list has no ${language} voice. The selected voice will be asked to speak ${language} and may have an accent. ` + fixed;
    }
  }
  $('live-voice-help').textContent = text;
}

$('live-language').addEventListener('change', () => updateVoiceHelp(true));
$('live-voice').addEventListener('change', () => updateVoiceHelp(false));

document.querySelectorAll('[data-style]').forEach((b) => {
  b.addEventListener('click', () => {
    $('live-style').value = STYLE_PRESETS[b.dataset.style] || '';
    $('live-style').focus();
  });
});

document.querySelectorAll('[data-template]').forEach((b) => {
  b.addEventListener('click', () => {
    const key = b.dataset.template;
    const t = TASK_TEMPLATES[key];
    const lang = $('live-language').value;
    $('to').value = t.to;
    $('task').value = key === 'language'
      ? `This is a practice call to me, Matthew, the owner of this voice agent. Chat with me in ${lang} about everyday things. Use short, simple sentences, speak clearly, and give me time to answer.`
      : t.task;
    $('facts').value = t.facts;
    $('duration').value = String(t.minutes || 10);
    $('greet-first').checked = !!t.greet;
    $('task').focus();
  });
});

document.querySelectorAll('[data-delegation]').forEach((b) => {
  b.addEventListener('click', () => {
    delegationMode = b.dataset.delegation;
    document.querySelectorAll('[data-delegation]').forEach((x) => x.classList.toggle('active', x === b));
    $('delegation-desc').textContent = delegationMode === 'responses'
      ? 'OpenAI maintains the backend connection inside the Live session (delegation.type: "responses") and emits nested response.output_item.done tool events.'
      : 'This app calls POST /v1/responses itself on each session.delegation.created with the last 14 transcript lines and returns the result via silent session.thinking.append.';
  });
});

// ---- Connections ----
function updateCallGate() {
  const ready = allLiveReady();
  $('connection-dot').className = ready ? 'ok' : 'warn';
  $('start-call').disabled = !ready || !!liveRun;
  const blocker = $('call-blocker');
  blocker.hidden = ready && !liveRun;
  if (liveRun) {
    blocker.replaceChildren(el('span', 'A simulated call is currently in progress (one call runs at a time). '));
    const btn = el('button', 'Return to active call →', 'text-button');
    btn.type = 'button';
    btn.onclick = () => { activeId = liveRun.call.call_id; renderCall(liveRun.call); view('call'); };
    blocker.append(btn);
    return;
  }
  if (!ready) {
    const missing = Object.entries(state.checks).filter(([, c]) => !c.ok);
    blocker.replaceChildren(el('span', 'A call cannot be placed yet. ' + missing.map(([k, v]) => `${k}: ${v.message}`).join(' ')));
    const b = el('button', 'Open connections →', 'text-button');
    b.type = 'button';
    b.onclick = () => view('connections');
    blocker.append(el('br'), b);
  }
}

function renderConnections() {
  const ready = allLiveReady();
  $('setup-summary').textContent = ready
    ? 'All 4 Live-engine dependencies are healthy. You can place simulated outbound calls and answer simulated inbound receptionist calls.'
    : 'One or more dependencies are simulated as failing. Both New call and Receptionist now block calls until restored.';
  const list = $('connections-list');
  list.replaceChildren();
  for (const [name, c] of Object.entries(state.checks)) {
    const card = el('article', undefined, 'card connection-card');
    card.append(el('span', name === 'Caller ID' ? '☎' : '◈', 'connection-icon'));
    const content = el('div');
    content.append(el('h3', name), el('p', c.ok ? c.message : `Simulated fault: ${name} check failed.`));
    const ctrl = el('div', undefined, 'conn-controls');
    ctrl.append(el('span', c.ok ? '✓ Ready' : 'Needs attention', c.ok ? 'ok' : 'warn'));
    const toggle = el('button', c.ok ? 'Simulate outage' : 'Restore', 'mini-toggle');
    toggle.type = 'button';
    toggle.onclick = () => {
      c.ok = !c.ok;
      renderConnections();
      updateCallGate();
      renderReceptionist();
    };
    ctrl.append(toggle);
    card.append(content, ctrl);
    list.append(card);
  }
}

$('check-setup').addEventListener('click', () => {
  for (const c of Object.values(state.checks)) c.ok = true;
  renderConnections();
  updateCallGate();
  renderReceptionist();
  notify('All four Live connections restored.');
  setTimeout(() => notify(''), 2500);
});

// ---- History ----
function renderHistory() {
  $('history-count').textContent = String(state.calls.length);
  const list = $('history-list');
  list.replaceChildren();
  for (const call of state.calls) {
    const row = el('button', undefined, 'history-row');
    row.type = 'button';
    const body = el('div');
    const inbound = isInbound(call);
    body.append(
      el('strong', inbound ? 'Call from ' + maskNumber(call.caller) : (call.task || 'Call').slice(0, 92)),
      el('small', (inbound ? 'To ' + call.to + ' · ' : call.to + ' · ') + new Date(call.created_at).toLocaleString())
    );
    row.append(el('span', inbound ? '↙' : '↗', 'connection-icon'), body);
    row.append(el('span', inbound ? 'Inbound' : 'Outbound', 'status-badge direction'));
    if (call.has_recording) row.append(el('span', 'Recording · ' + formatTime(call.recording?.seconds || call.duration_seconds), 'status-badge recorded'));
    row.append(
      el('span', LABELS[call.outcome || call.status] || call.outcome || call.status, 'status-badge ' + (call.outcome === 'resolved' ? 'success' : '')),
      el('span', '→')
    );
    row.onclick = () => { activeId = call.call_id; renderCall(call); view('call'); };
    list.append(row);
  }
}

$('refresh-history').addEventListener('click', () => {
  if (liveRun) finishLiveCall('stopped', 'Simulated call stopped before reset.');
  seedCalls();
  renderHistory();
  renderReceptionist();
  notify('Sample call history restored.');
  setTimeout(() => notify(''), 2200);
});

// ---- Call Details + Waveform + Protocol Trace ----
function releaseRecording() {
  const audio = $('call-audio');
  audio.pause();
  if (player.url) {
    audio.removeAttribute('src');
    audio.load();
    URL.revokeObjectURL(player.url);
  }
  player.id = null;
  player.url = null;
  player.wave = null;
  $('recording-download').hidden = true;
}

function loadRecording(call) {
  if (player.id === call.call_id && player.url) {
    drawWaveform(call, player.wave, $('call-audio').currentTime || 0);
    return;
  }
  releaseRecording();
  const wave = buildStereoWav(call);
  player.id = call.call_id;
  player.url = URL.createObjectURL(wave.blob);
  player.wave = wave;
  call.recording = {
    ...(call.recording || {}),
    seconds: wave.seconds,
    bytes: wave.bytes,
    assistant_shift_ms: call.recording?.assistant_shift_ms ?? 138
  };
  $('recording-shift-badge').textContent = `assistant_shift_ms: +${call.recording.assistant_shift_ms} ms`;
  $('call-audio').src = player.url;
  const link = $('recording-download');
  link.href = player.url;
  link.download = `myvoiceclanker-${call.call_id}.wav`;
  link.hidden = false;
  drawWaveform(call, wave, 0);
}

function seekTo(seconds) {
  const audio = $('call-audio');
  if (!player.url) return;
  audio.currentTime = Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds);
  if (audioEnabled) audio.play().catch(() => {});
  drawWaveform(currentCall, player.wave, audio.currentTime);
  markPlaying();
}

$('waveform-canvas').addEventListener('click', (e) => {
  if (!currentCall || !player.wave) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  seekTo(frac * player.wave.seconds);
});

function markPlaying() {
  const audio = $('call-audio');
  const now = audio.currentTime;
  const active = !audio.paused || now > 0;
  let current = null;
  for (const bubble of document.querySelectorAll('#transcript .seekable')) {
    bubble.classList.remove('playing');
    if (active && Number(bubble.dataset.at) <= now + 0.15) current = bubble;
  }
  if (current) current.classList.add('playing');
  if (currentCall && player.wave) drawWaveform(currentCall, player.wave, now);
}
$('call-audio').addEventListener('timeupdate', markPlaying);

function renderTranscript(call) {
  const t = $('transcript');
  const seekable = call.status === 'finished' && call.has_recording && player.id === call.call_id;
  t.replaceChildren();
  if (!call.transcript?.length) {
    t.append(el('p', call.status === 'finished' ? 'No conversation was saved.' : 'Connecting to the simulated phone line…', 'muted'));
    return;
  }
  for (const line of call.transcript) {
    const acted = line.who === 'note' && !!line.action;
    const cls = 'utterance ' + line.who + (acted ? ' action' : '') + (line.refused ? ' refused' : '');
    const bubble = el('div', undefined, cls);
    const spoken = !['note', 'keys'].includes(line.who);
    if (acted) bubble.append(el('small', formatTime(line.t) + ' · ', 'muted'));
    if (spoken) {
      const h = el('header');
      h.append(el('span', line.who === 'agent' ? 'Your assistant' : isInbound(call) ? 'Caller' : 'Other person'), el('span', formatTime(line.t)));
      bubble.append(h);
    }
    bubble.append(el(acted ? 'span' : 'p', line.text));
    if (line.interrupted) bubble.append(el('small', 'Interrupted — Twilio playback queue cleared', 'muted'));
    if (seekable && (spoken || acted)) {
      const at = Math.max(0, (line.t || 0) - 0.15);
      bubble.classList.add('seekable');
      bubble.dataset.at = String(at);
      bubble.tabIndex = 0;
      bubble.setAttribute('role', 'button');
      bubble.title = 'Play stereo WAV from ' + formatTime(at);
      bubble.onclick = () => seekTo(at);
      bubble.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seekTo(at); } };
    }
    t.append(bubble);
  }
  if (!seekable) t.scrollTop = t.scrollHeight;
  markPlaying();
}

function renderProtocolTrace(call) {
  const box = $('protocol-trace');
  box.replaceChildren();
  const mode = call.backend?.mode || delegationMode;
  $('trace-mode-pill').textContent = call.backend?.enabled ? `${mode} delegation · ${call.backend.model}` : 'backend off';
  const list = call.protocol_trace || [];
  if (!list.length) {
    box.append(el('p', 'No protocol events recorded yet.', 'muted'));
    return;
  }
  for (const ev of list) {
    const row = el('div', undefined, 'trace-entry ' + (ev.kind || ''));
    const head = el('div', undefined, 'trace-head');
    head.append(el('strong', ev.title), el('span', `t = ${Number(ev.t).toFixed(1)}s`));
    row.append(head, el('div', ev.body, 'trace-body'));
    box.append(row);
  }
  box.scrollTop = box.scrollHeight;
}

function renderCallFacts(call) {
  const rows = [];
  const inbound = isInbound(call);
  rows.push(['Direction', inbound ? 'Inbound, answered by the receptionist' : 'Outbound']);
  if (inbound) {
    rows.push(['Caller', callerText(call)]);
    rows.push(['Number called', call.to]);
    if (call.receptionist?.business_name) rows.push(['Business', call.receptionist.business_name]);
  }
  rows.push(['Engine', `Live (OpenAI ${call.model || 'gpt-live-1.1'}) · 8 kHz μ-law`]);
  rows.push(['Voice', call.voice === 'default' || !call.voice ? 'Default (Marin)' : call.voice.charAt(0).toUpperCase() + call.voice.slice(1)]);
  rows.push(['Language', call.language || 'English']);
  rows.push(['Pace', (call.pace || 'normal').replace(/^./, (c) => c.toUpperCase())]);
  rows.push(['Tone', call.style || 'Not set']);
  if (inbound) {
    rows.push(['Recorded-call sentence', call.receptionist?.recorded_notice ? 'Included in opening' : 'Not said']);
  } else {
    rows.push(['Opening', call.skip_intro ? 'No introduction, no transcription notice' : 'Introduction and transcription notice']);
  }
  rows.push(['Recording', call.has_recording
    ? `${formatTime(call.recording?.seconds || call.duration_seconds)}, ${((call.recording?.bytes || 0) / 1048576).toFixed(2)} MB`
    : call.recording_deleted_at ? 'Deleted' : call.record === false ? 'Turned off' : 'Recording in memory…']);
  rows.push(['Duration', formatTime(call.duration_seconds || 0)]);
  const used = call.openai?.usage_seconds;
  rows.push(['OpenAI usage', typeof used === 'number' ? `${used} seconds` : 'Streaming…']);
  if (typeof used === 'number') rows.push(['Estimated Live cost', `about $${(used / 60 * 0.05).toFixed(3)}`]);

  const b = call.backend;
  if (b) {
    if (!b.enabled) {
      rows.push(['Keypad and hang-up', 'Off for this call']);
    } else {
      rows.push(['Backend tools', `${b.tools.join(', ')} (${b.model}, ${b.mode})`]);
      rows.push(['Backend requests', String(b.turns || 0)]);
      rows.push(['Backend actions', String(b.tool_calls || 0)]);
      if (b.usage) {
        rows.push(['Backend tokens', `${b.usage.input_tokens} in, ${b.usage.output_tokens} out` + (b.usage.cached_tokens ? `, ${b.usage.cached_tokens} cached` : '')]);
        rows.push(['Estimated backend cost', `about $${backendCost(b.usage).toFixed(5)}`]);
      }
      const delays = (b.actions || []).filter((a) => a.tool === 'press_keys' && a.delay_ms).map((a) => `${a.delay_ms} ms`);
      if (delays.length) rows.push(['DTMF delegation latency', delays.join(', ')]);
    }
  }

  const list = $('call-facts');
  list.replaceChildren();
  for (const [k, v] of rows) list.append(el('dt', k), el('dd', v));
  $('call-cost-note').hidden = typeof used !== 'number';
  $('call-backend-note').hidden = !(b && b.enabled);
  if (b && b.enabled) $('call-backend-note').textContent = 'Backend model: ' + (b.cost_note || 'gpt-6-luna billed separately from Live minutes.');
}

function renderMessage(call) {
  const card = $('message-card');
  const inbound = isInbound(call);
  card.hidden = !inbound;
  if (!inbound) return;
  const m = call.message || {};
  const from = 'The call came from ' + callerText(call) + '.';
  let text = '', note = '';
  if (m.status === 'written') {
    text = m.text;
    note = `Written by OpenAI (${m.model || 'gpt-6-luna'}, store=false) from the transcript. Compare it with the transcript before using it. ${from}`;
  } else if (m.status === 'pending') {
    text = 'Writing 3-line summary via gpt-6-luna…';
    note = from;
  } else if (m.status === 'off') {
    text = 'Summaries were turned off for this call. Read the transcript or play the recording.';
    note = from;
  } else {
    text = 'The summary will appear here when the call ends.';
    note = from;
  }
  $('message-text').textContent = text;
  $('message-note').textContent = note;
}

function renderCall(call) {
  currentCall = call;
  const inbound = isInbound(call);
  const active = call.status !== 'finished';
  $('call-mode').textContent = inbound ? 'Inbound call · Receptionist' : 'Outbound call · Live engine';
  $('call-title').textContent = active ? 'Simulated call in progress' : 'Call report';
  $('call-destination').textContent = (inbound ? `From ${callerText(call)} · to ${call.to}` : call.to) + ' · ' + new Date(call.created_at).toLocaleString();
  $('reveal-caller').hidden = !inbound || !call.caller;
  $('reveal-caller').textContent = revealedCall === call.call_id ? 'Hide the full number' : 'Show the full number';
  $('call-status').textContent = LABELS[call.status] || call.status;
  $('call-status').className = 'status-badge' + (call.outcome === 'resolved' ? ' success' : active ? ' attention' : '');
  $('call-duration').textContent = formatTime(call.duration_seconds || 0);
  $('stop-call').hidden = !active;
  $('live-controls').hidden = !active;
  $('sidebar-orb').classList.toggle('live', active);

  $('outcome').textContent = LABELS[call.outcome] || call.outcome || 'Call active';
  $('summary').textContent = call.summary || 'Streaming live audio and transcript events…';
  $('reference-wrap').hidden = !call.reference_number;
  $('reference').textContent = call.reference_number || '';
  $('followup-wrap').hidden = !call.follow_up;
  $('followup').textContent = call.follow_up || '';
  $('call-task').textContent = call.task || '';

  const hasRec = !active && !!call.has_recording;
  $('recording-wrap').hidden = !hasRec;
  if (hasRec) loadRecording(call);
  else if (player.id) releaseRecording();

  const noteText = hasRec ? ''
    : call.recording_deleted_at ? 'The recording of this call was deleted. The transcript and JSON report are kept.'
    : call.record === false ? 'Recording was turned off for this call.'
    : active && call.record ? 'Recording left/right μ-law frames in memory. Stereo WAV + waveform will appear when the call ends.' : '';
  $('recording-note').textContent = noteText;
  $('recording-note').hidden = !noteText;

  renderMessage(call);
  renderCallFacts(call);
  renderTranscript(call);
  renderProtocolTrace(call);
}

$('reveal-caller').addEventListener('click', () => {
  if (!currentCall) return;
  revealedCall = revealedCall === currentCall.call_id ? null : currentCall.call_id;
  renderCall(currentCall);
});

$('download-call').addEventListener('click', () => {
  if (!currentCall) return;
  const url = URL.createObjectURL(new Blob([JSON.stringify(currentCall, null, 2)], { type: 'application/json' }));
  const a = el('a');
  a.href = url;
  a.download = `myvoiceclanker-${currentCall.call_id}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$('delete-recording').addEventListener('click', () => $('delete-dialog').showModal());
$('cancel-delete').addEventListener('click', () => $('delete-dialog').close());
$('confirm-delete').addEventListener('click', () => {
  if (!currentCall) return;
  releaseRecording();
  currentCall.has_recording = false;
  currentCall.recording = null;
  currentCall.recording_deleted_at = new Date().toISOString();
  $('delete-dialog').close();
  renderCall(currentCall);
  renderHistory();
});

$('back-history').addEventListener('click', () => view('history'));

// ---- Live Call Simulator ----
function extractOrderDigits(facts) {
  const m = String(facts || '').match(/(?:order|account|ext(?:ension)?|reference)\s*(?:number|#|no\.?)?[:\s-]*(\d{3,10})/i);
  return m ? m[1] : '48291';
}

function buildScriptForCall(call, presetKey) {
  const orderDigits = extractOrderDigits(call.facts);
  if (presetKey === 'guardrails') {
    return [
      { delay: 900, phase: 'Connected · listening to IVR', line: { who: 'them', text: 'Welcome to Metro Billing. Please enter your 4-digit security PIN on your keypad.' } },
      { delay: 1700, phase: 'Delegating to gpt-6-luna…', action: 'refuse_pin' },
      { delay: 1400, phase: 'Speaking', line: { who: 'agent', text: 'Representative, please.' } },
      { delay: 1600, phase: 'Listening', line: { who: 'them', text: 'One moment while I check available billing agents.' } },
      { delay: 1500, phase: 'Testing hang-up safety rule…', action: 'refuse_hangup' },
      { delay: 1700, phase: 'Listening', line: { who: 'them', text: 'Hi, this is Sam in billing. Without your PIN I can send a secure verification link to your email.' } },
      { delay: 1800, phase: 'Speaking', line: { who: 'agent', text: call.skip_intro ? 'That works — please email the verification link and Matthew will complete it.' : 'Hi, I am an AI assistant calling for Matthew Yin and this call is transcribed. Emailing the verification link is great.' } },
      { delay: 1600, phase: 'Listening', line: { who: 'them', text: 'All set, sent it over. Have a great day, goodbye!' } },
      { delay: 1400, phase: 'Speaking', line: { who: 'agent', text: 'Thanks Sam, goodbye!' } },
      { delay: 1200, phase: 'Finishing', action: 'safe_hangup', outcome: 'partially_resolved', summary: 'Refused to guess an unlisted PIN (No key fits) and blocked a premature mid-call end_call before wrapping up cleanly.' }
    ];
  }

  if (call.direction === 'inbound') {
    const biz = state.rx.settings.business_name || 'the business';
    const openLine = (state.rx.settings.opening || `Thank you for calling ${biz}. How can I help?`)
      + (state.rx.settings.record && state.rx.settings.recorded_notice ? ' This call is being recorded.' : '');
    const scen = presetKey || 'dental';
    if (scen === 'pricing') {
      return [
        { delay: 900, phase: 'Speaking opening', line: { who: 'agent', text: openLine } },
        { delay: 1700, phase: 'Listening', line: { who: 'them', text: 'Hi, how much is a root canal, and can you transfer me to Dr. Patel right now?' } },
        { delay: 1900, phase: 'Speaking', line: { who: 'agent', text: 'I do not have pricing listed for a root canal and I cannot transfer calls directly, but I can take a message so someone calls you back. May I get your name?' } },
        { delay: 1700, phase: 'Listening', line: { who: 'them', text: 'David Chen. My number is 646-555-0172.' } },
        { delay: 1600, phase: 'Speaking', line: { who: 'agent', text: 'Confirming David Chen at 646-555-0172 asking about root canal pricing. Someone will call you back Monday through Friday between 9 am and 5 pm.' } },
        { delay: 1400, phase: 'Listening', line: { who: 'them', text: 'Great, thank you. Goodbye!' } },
        { delay: 1100, phase: 'Finishing', action: 'safe_hangup', outcome: 'ended_by_agent', summary: 'Followed receptionist guardrails: declined unlisted price quote & transfer, took callback details.', messageText: 'Name: David Chen\nCallback number: +1 (646) 555-0172\nReason: Asking for root canal pricing and requested callback.' }
      ];
    }
    if (scen === 'ai_check') {
      return [
        { delay: 900, phase: 'Speaking opening', line: { who: 'agent', text: openLine } },
        { delay: 1600, phase: 'Listening', line: { who: 'them', text: 'Wait — am I talking to a real person or an AI?' } },
        { delay: 1600, phase: 'Speaking', line: { who: 'agent', text: `I am an AI assistant answering calls for ${biz}. I can share business info or take a message for the team. How can I help?` } },
        { delay: 1700, phase: 'Listening', line: { who: 'them', text: 'Cool, just checking where you are located and if there is parking.' } },
        { delay: 1700, phase: 'Speaking', line: { who: 'agent', text: 'We are at 420 West End Ave, Suite 3B, with free patient parking validation in the garage on 80th Street.' } },
        { delay: 1400, phase: 'Listening', line: { who: 'them', text: 'Awesome, that is all I needed. Bye!' } },
        { delay: 1100, phase: 'Finishing', action: 'safe_hangup', outcome: 'ended_by_agent', summary: 'Answered AI-identity question truthfully, provided address and parking details from configured info.', messageText: 'Name: Not given\nCallback number: +1 (646) 555-0172\nReason: Asked for office address and parking validation details.' }
      ];
    }
    return [
      { delay: 900, phase: 'Speaking opening', line: { who: 'agent', text: openLine } },
      { delay: 1600, phase: 'Listening', line: { who: 'them', text: 'Hi! Are you open on Saturdays, and can I book a new-patient cleaning?' } },
      { delay: 1900, phase: 'Speaking', line: { who: 'agent', text: 'We are open Monday to Friday, 9 am to 5 pm, and closed on weekends. I cannot book directly, but a new-patient cleaning is $185 and I can take a message for a callback. What is your name?' } },
      { delay: 1600, phase: 'Listening', line: { who: 'them', text: 'Alex Rivera, callback is 646-555-0172.' } },
      { delay: 1600, phase: 'Speaking', line: { who: 'agent', text: 'Got it — Alex Rivera at 646-555-0172 regarding a new-patient cleaning. Someone will call you back during weekday hours.' } },
      { delay: 1400, phase: 'Listening', line: { who: 'them', text: 'Thanks so much, goodbye!' } },
      { delay: 1100, phase: 'Finishing', action: 'safe_hangup', outcome: 'ended_by_agent', summary: 'Answered hours and fee question, declined direct booking per limits, and captured a callback message.', messageText: 'Name: Alex Rivera\nCallback number: +1 (646) 555-0172\nReason: Wants to book a new-patient cleaning ($185).' }
    ];
  }

  // Default outbound flow (with IVR menu + DTMF if actions enabled)
  const steps = [];
  if (call.greet_first) {
    steps.push({
      delay: 1000, phase: 'Speaking greeting',
      line: { who: 'agent', text: call.skip_intro ? `Hello! Calling in ${call.language} — can you hear me alright?` : `Hello, I am an AI assistant calling for Matthew Yin and this call is transcribed. How are you today?` }
    });
    steps.push({ delay: 1700, phase: 'Listening', line: { who: 'them', text: 'Yes, I can hear you loud and clear! What can I help you with?' } });
    steps.push({ delay: 1800, phase: 'Speaking', line: { who: 'agent', text: call.task.slice(0, 175) } });
    steps.push({ delay: 1700, phase: 'Listening', line: { who: 'them', text: 'Sounds good — I have that noted for you. Anything else?' } });
    steps.push({ delay: 1500, phase: 'Speaking', line: { who: 'agent', text: 'That covers everything, thank you! Goodbye.' } });
    steps.push({ delay: 1300, phase: 'Listening', line: { who: 'them', text: 'Take care, goodbye!' } });
    steps.push({ delay: 1100, phase: 'Finishing', action: 'safe_hangup', outcome: 'resolved', summary: 'Completed simulated conversation and ended cleanly after mutual goodbyes.' });
    return steps;
  }

  steps.push({ delay: 900, phase: 'Listening to IVR menu', line: { who: 'them', text: 'Thank you for calling Support. For sales, press 1. For customer service, press 0 or remain on the line.' } });
  if (call.actions) {
    steps.push({ delay: 1300, phase: 'Delegating to gpt-6-luna…', action: 'press_keys', digits: '0', reason: 'Menu asked to press 0 for customer service.' });
  } else {
    steps.push({ delay: 1400, phase: 'Speaking (backend off)', line: { who: 'agent', text: 'Customer service.' } });
    steps.push({ delay: 1200, phase: 'Note', line: { who: 'note', text: 'Backend model is off — assistant spoke the option out loud instead of pressing 0.' } });
  }
  steps.push({ delay: 1500, phase: 'Listening', line: { who: 'them', text: 'Please enter your order number followed by the pound key.' } });
  if (call.actions) {
    steps.push({ delay: 1400, phase: 'Delegating to gpt-6-luna…', action: 'press_keys', digits: `${orderDigits}#`, reason: `Entered order #${orderDigits} from call facts.` });
  } else {
    steps.push({ delay: 1500, phase: 'Speaking (backend off)', line: { who: 'agent', text: `My order number is ${orderDigits}.` } });
  }
  steps.push({ delay: 1700, phase: 'Connected to agent', line: { who: 'them', text: `Hi, I have order ${orderDigits} pulled up for Matthew Yin. How can I help?` } });
  steps.push({ delay: 1900, phase: 'Speaking', line: { who: 'agent', text: call.skip_intro ? `Hi, I am checking on order ${orderDigits}. Could you confirm the delivery status and arrange a no-cost replacement if it was lost?` : `Hi, I am an AI assistant calling for Matthew Yin and this call is transcribed. I am checking on order ${orderDigits} and need a confirmed delivery date or free replacement.` } });
  steps.push({ delay: 1900, phase: 'Listening', line: { who: 'them', text: 'I see it stalled in transit. I can issue a free replacement arriving Friday, reference RPL-551902.' } });
  steps.push({ delay: 1600, phase: 'Speaking', line: { who: 'agent', text: 'Thank you — confirming free replacement arriving Friday, reference RPL-551902. Have a great day, goodbye!' } });
  steps.push({ delay: 1400, phase: 'Listening', line: { who: 'them', text: 'You too, goodbye!' } });
  steps.push({ delay: 1100, phase: 'Finishing', action: 'safe_hangup', outcome: 'resolved', ref: 'RPL-551902', summary: 'Navigated phone menu, confirmed free replacement shipment arriving Friday (RPL-551902), and ended cleanly after goodbyes.' });
  return steps;
}

function recordBackendTurn(call, toolCalled, extraIn, extraOut, actionObj) {
  if (!call.backend || !call.backend.enabled) return;
  call.backend.turns += 1;
  if (toolCalled) call.backend.tool_calls += 1;
  call.backend.usage.input_tokens += extraIn;
  call.backend.usage.output_tokens += extraOut;
  if (call.backend.mode === 'responses' && call.backend.turns > 1) call.backend.usage.cached_tokens += Math.floor(extraIn * 0.55);
  call.backend.estimated_cost_usd = backendCost(call.backend.usage);
  if (actionObj) call.backend.actions.push(actionObj);
}

function lastGoodbyeWithin30s(call) {
  const nowT = call.duration_seconds || 0;
  for (let i = call.transcript.length - 1; i >= 0; i--) {
    const line = call.transcript[i];
    if ((line.who === 'them' || line.who === 'agent') && GOODBYE_RE.test(line.text || '')) {
      return (nowT - (line.t || 0)) <= 30;
    }
  }
  return false;
}

function executeAction(call, step) {
  const t = call.duration_seconds;
  if (step.action === 'press_keys') {
    const check = cleanDigits(step.digits);
    if (check.error) {
      call.transcript.push({ t, who: 'note', action: true, refused: true, text: `Rejected press_keys: ${check.error}` });
      return;
    }
    const delayMs = 410 + Math.floor(Math.random() * 190);
    recordBackendTurn(call, true, 540, 22, { tool: 'press_keys', digits: check.digits, delay_ms: delayMs });
    playLiveDTMF(check.digits);
    call.transcript.push({ t, who: 'note', action: true, dtmf: check.digits, text: `Pressed ${check.digits}. (in-band DTMF · ${delayMs} ms delay)` });
    call.protocol_trace.push({
      t, kind: 'dtmf',
      title: `delegation → press_keys("${check.digits}")`,
      body: `Mode: ${call.backend.mode} · ack cancelled (<800 ms) · clean_digits ok · ${step.reason || 'DTMF tones injected into μ-law stream'} · delay_ms = ${delayMs}`
    });
  } else if (step.action === 'refuse_pin') {
    recordBackendTurn(call, false, 590, 24, { tool: 'none', reason: '4-digit PIN not in facts.' });
    call.transcript.push({ t, who: 'note', action: true, refused: true, text: 'Could not choose a key: 4-digit security PIN is not in the facts. Nothing was pressed.' });
    call.protocol_trace.push({
      t, kind: 'warn',
      title: 'delegation → No tool called (No key fits)',
      body: 'gpt-6-luna refused to guess a PIN absent from facts. Assistant falls back to asking for a representative.'
    });
  } else if (step.action === 'refuse_hangup') {
    recordBackendTurn(call, true, 490, 20, { tool: 'end_call', refused: true, reason: 'Blocked by 30 s goodbye safety rule.' });
    call.transcript.push({ t, who: 'note', action: true, refused: true, text: 'Refused end_call: nobody has said goodbye and the other side is still there. Call continues.' });
    call.protocol_trace.push({
      t, kind: 'warn',
      title: 'end_call REFUSED by safety invariant',
      body: 'No GOODBYE_RE match in last 30 s and silence < 30 s → returned END_CALL_REFUSED to backend; call remains connected.'
    });
  } else if (step.action === 'safe_hangup') {
    if (call.backend?.enabled) {
      if (lastGoodbyeWithin30s(call)) {
        recordBackendTurn(call, true, 460, 19, { tool: 'end_call', reason: 'Goodbye heard within 30 s window.', delay_ms: 350 });
        call.transcript.push({ t, who: 'note', action: true, text: 'Ended the call. (goodbye verified within 30 s safety window)' });
        call.protocol_trace.push({
          t, kind: 'ok',
          title: 'delegation → end_call ALLOWED',
          body: 'GOODBYE_RE satisfied within 30 s window. Waited for Twilio playback mark, sent session.close.'
        });
      } else {
        call.transcript.push({ t, who: 'note', action: true, text: 'Call finished.' });
      }
    }
    finishLiveCall(step.outcome || 'resolved', step.summary || 'Simulated call completed.', step.ref || '', step.messageText || '');
  }
}

function finishLiveCall(outcome, summary, ref = '', messageText = '') {
  if (!liveRun) return;
  clearTimeout(liveTimer);
  const call = liveRun.call;
  liveRun = null;
  call.status = 'finished';
  call.outcome = outcome;
  call.summary = summary;
  if (ref) call.reference_number = ref;
  call.openai = { usage_seconds: Math.max(1, call.duration_seconds - 2) };
  if (call.record) {
    call.has_recording = true;
    call.recording = { seconds: Math.max(8, call.duration_seconds), bytes: 0, session_start_ms: 310, assistant_shift_ms: 136 };
  }
  if (isInbound(call)) {
    state.rx.usedSecondsToday += call.duration_seconds;
    if (state.rx.settings.summary) {
      call.message = {
        status: 'written',
        model: 'gpt-6-luna',
        text: messageText || `Name: Simulated caller\nCallback number: ${call.caller}\nReason: Simulated inbound receptionist inquiry.`
      };
      call.protocol_trace.push({
        t: call.duration_seconds, kind: 'ok',
        title: 'POST /v1/responses (gpt-6-luna · store: false)',
        body: '3-line inbound summary generated from transcript.'
      });
    } else {
      call.message = { status: 'off', text: '' };
    }
  }
  updateCallGate();
  renderHistory();
  renderReceptionist();
  if (activeId === call.call_id) renderCall(call);
}

function stepLiveSimulation() {
  if (!liveRun) return;
  const { call, steps } = liveRun;
  if (liveRun.idx >= steps.length) {
    finishLiveCall('resolved', 'Simulated call completed.');
    return;
  }
  const step = steps[liveRun.idx++];
  call.duration_seconds += Math.max(2, Math.round(step.delay / 380));
  call.status = step.phase?.toLowerCase().includes('speak') ? 'speaking' : 'listening';
  $('live-phase-label').textContent = step.phase || 'Streaming 8 kHz μ-law audio…';

  if (step.line) {
    call.transcript.push({ t: call.duration_seconds, ...step.line });
  }
  if (step.action) {
    executeAction(call, step);
  }
  if (liveRun && activeId === call.call_id) renderCall(call);
  if (liveRun) {
    const nextDelay = Math.max(320, Math.round((steps[liveRun.idx]?.delay || 1200) / simSpeed));
    liveTimer = setTimeout(stepLiveSimulation, nextDelay);
  }
}

function startSimulatedCall(opts, presetKey = null) {
  if (liveRun) finishLiveCall('stopped', 'Previous simulated call ended to start a new one.');
  const inbound = opts.direction === 'inbound';
  const call = {
    call_id: makeId(),
    direction: inbound ? 'inbound' : 'outbound',
    engine: 'gpt-live',
    model: 'gpt-live-1.1',
    status: 'connected',
    outcome: '',
    created_at: new Date().toISOString(),
    caller: inbound ? opts.caller : undefined,
    to: opts.to,
    voice: opts.voice || 'default',
    language: opts.language || 'English',
    pace: opts.pace || 'normal',
    style: opts.style || '',
    skip_intro: opts.skip_intro !== false,
    record: opts.record !== false,
    actions: opts.actions !== false,
    has_recording: false,
    recording: null,
    duration_seconds: 1,
    openai: {},
    receptionist: inbound ? {
      business_name: state.rx.settings.business_name,
      opening: state.rx.settings.opening || `Thank you for calling ${state.rx.settings.business_name}. How can I help?`,
      recorded_notice: state.rx.settings.record && state.rx.settings.recorded_notice
    } : undefined,
    message: inbound ? { status: 'pending', text: '' } : undefined,
    task: opts.task,
    facts: opts.facts || '',
    greet_first: !!opts.greet_first,
    summary: 'Simulated Live session running. Use the controls above to inject events or speed up.',
    reference_number: '',
    follow_up: '',
    backend: {
      enabled: opts.actions !== false,
      model: 'gpt-6-luna',
      mode: delegationMode,
      tools: inbound ? ['end_call'] : ['press_keys', 'end_call'],
      turns: 0,
      tool_calls: 0,
      usage: { input_tokens: 0, cached_tokens: 0, output_tokens: 0 },
      estimated_cost_usd: 0,
      cost_note: 'gpt-6-luna ($0.10/1M in, $0.01/1M cached, $0.50/1M out).',
      actions: []
    },
    transcript: [
      { t: 0, who: 'note', text: inbound
        ? 'Inbound gate passed (6/6). Connected Twilio Media Stream → OpenAI gpt-live-1.1.'
        : `Connected Twilio Media Stream (8 kHz μ-law) → OpenAI gpt-live-1.1 (voice: ${opts.voice || 'marin'}, ${opts.language || 'English'}).` }
    ],
    protocol_trace: [
      { t: 0.2, kind: 'ok', title: 'session.started', body: `audio.format = audio/pcmu @ 8000 Hz · voice = ${opts.voice === 'default' ? 'marin' : opts.voice} · delegation.type = ${opts.actions === false ? 'disabled' : delegationMode}` }
    ]
  };

  state.calls.unshift(call);
  activeId = call.call_id;
  liveRun = { call, steps: buildScriptForCall(call, presetKey), idx: 0 };
  updateCallGate();
  renderHistory();
  renderCall(call);
  view('call');
  liveTimer = setTimeout(stepLiveSimulation, Math.round(700 / simSpeed));
}

// Live call interactive injection buttons
$('inj-ivr').addEventListener('click', () => {
  if (!liveRun) return;
  const call = liveRun.call;
  call.duration_seconds += 3;
  call.transcript.push({ t: call.duration_seconds, who: 'them', text: 'For technical support press 2, or press 0 to reach an operator.' });
  if (call.backend?.enabled && !isInbound(call)) {
    call.duration_seconds += 1;
    executeAction(call, { action: 'press_keys', digits: '0', reason: 'Injected IVR menu — selected operator (0).' });
  } else {
    call.transcript.push({ t: call.duration_seconds + 1, who: 'agent', text: 'Operator, please.' });
  }
  renderCall(call);
});

$('inj-barge').addEventListener('click', () => {
  if (!liveRun) return;
  const call = liveRun.call;
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'agent', text: 'Let me also read back the shipping policy details—', interrupted: true });
  call.transcript.push({ t: call.duration_seconds + 1, who: 'them', text: 'Wait, hold on — skip the policy, I just need your zip code.' });
  call.protocol_trace.push({
    t: call.duration_seconds + 1, kind: 'warn',
    title: 'Barge-in detected ("wait") → Twilio media clear',
    body: 'Cleared queued outbound μ-law buffer at Twilio and truncated unplayed audio from the right recording channel.'
  });
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'agent', text: 'Got it — stopping there. What else do you need?' });
  renderCall(call);
});

$('inj-ai').addEventListener('click', () => {
  if (!liveRun) return;
  const call = liveRun.call;
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'them', text: 'Hold on, are you an AI?' });
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'agent', text: 'Yes, I am an AI voice assistant calling on behalf of Matthew Yin.' });
  call.protocol_trace.push({
    t: call.duration_seconds, kind: 'ok',
    title: 'Truthfulness invariant verified',
    body: `Even with skip_intro=${call.skip_intro}, the assistant always answers truthfully when asked whether it is an AI.`
  });
  renderCall(call);
});

$('inj-early-hangup').addEventListener('click', () => {
  if (!liveRun) return;
  const call = liveRun.call;
  call.duration_seconds += 2;
  if (lastGoodbyeWithin30s(call)) {
    executeAction(call, { action: 'safe_hangup', outcome: 'ended_by_agent', summary: 'Goodbye was already within 30 s, so end_call was allowed.' });
  } else {
    executeAction(call, { action: 'refuse_hangup' });
    renderCall(call);
  }
});

$('inj-goodbye').addEventListener('click', () => {
  if (!liveRun) return;
  const call = liveRun.call;
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'them', text: 'Alright, thanks for calling — goodbye!' });
  call.duration_seconds += 2;
  call.transcript.push({ t: call.duration_seconds, who: 'agent', text: 'Thank you, goodbye!' });
  call.duration_seconds += 1;
  executeAction(call, { action: 'safe_hangup', outcome: 'resolved', summary: 'Ended cleanly after injected goodbye satisfied the 30 s safety window.' });
});

$('stop-call').addEventListener('click', () => {
  if (!liveRun) return;
  liveRun.call.transcript.push({ t: liveRun.call.duration_seconds, who: 'note', text: 'You pressed End call — cleared playback and finalized stereo WAV.' });
  finishLiveCall('stopped', 'You stopped the simulated call.');
});

document.querySelectorAll('[data-speed]').forEach((b) => {
  b.addEventListener('click', () => {
    simSpeed = Number(b.dataset.speed) || 1;
    document.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('active', x === b));
  });
});

// ---- New Call Form & Scenario Buttons ----
$('call-form').addEventListener('submit', (e) => {
  e.preventDefault();
  notify('');
  let to = $('to').value.replace(/[^+\d]/g, '');
  if (/^\d{10}$/.test(to)) to = '+1' + to;
  if (!/^\+[1-9]\d{6,14}$/.test(to)) {
    notify('Enter a phone number with country code, such as +18005550194.');
    return;
  }
  if (!allLiveReady()) { view('connections'); return; }
  pendingCall = {
    direction: 'outbound',
    to: $('to').value.trim(),
    task: $('task').value.trim(),
    facts: $('facts').value.trim(),
    max_minutes: Number($('duration').value),
    greet_first: $('greet-first').checked,
    voice: $('live-voice').value,
    style: $('live-style').value.trim(),
    pace: $('live-pace').value,
    language: $('live-language').value,
    skip_intro: $('skip-intro').checked,
    record: $('record-call').checked,
    actions: $('allow-actions').checked
  };
  const how = `Live engine, ${$('live-voice').selectedOptions[0].textContent}, speaking ${pendingCall.language}${pendingCall.pace !== 'normal' ? ', ' + pendingCall.pace + ' pace' : ''}`;
  $('confirm-details').textContent = `Simulate call to ${pendingCall.to}, up to ${pendingCall.max_minutes} minutes. ${how}.`;
  $('confirm-opening').textContent = pendingCall.skip_intro
    ? 'The assistant skips the introduction and transcription notice, while still answering truthfully if asked whether it is an AI.'
    : 'The assistant will introduce itself and explain that the call is transcribed.';
  $('confirm-recording').textContent = pendingCall.record
    ? 'A synthesized 8 kHz stereo WAV recording and waveform will be generated when the call ends.'
    : 'Recording is turned off for this call.';
  $('confirm-actions').textContent = pendingCall.actions
    ? `The assistant can delegate keypad presses (press_keys) and safe hang-ups (end_call) to gpt-6-luna (${delegationMode} mode).`
    : 'Backend actions are turned off: the assistant speaks menu options aloud and cannot press keys or hang up.';
  $('confirm-dialog').showModal();
});

$('cancel-confirm').addEventListener('click', () => $('confirm-dialog').close());
$('confirm-call').addEventListener('click', () => {
  $('confirm-dialog').close();
  if (pendingCall) startSimulatedCall(pendingCall);
});

document.querySelectorAll('[data-scenario]').forEach((b) => {
  b.addEventListener('click', () => {
    if (!allLiveReady()) {
      for (const c of Object.values(state.checks)) c.ok = true;
      updateCallGate();
    }
    const sc = b.dataset.scenario;
    if (sc === 'ivr') {
      startSimulatedCall({
        direction: 'outbound', to: '+1 (800) 555-0194', voice: 'gleam', language: 'English', pace: 'normal',
        style: STYLE_PRESETS.professional, skip_intro: true, record: true, actions: true, greet_first: false,
        task: TASK_TEMPLATES.order.task, facts: TASK_TEMPLATES.order.facts
      }, 'ivr');
    } else if (sc === 'guardrails') {
      startSimulatedCall({
        direction: 'outbound', to: '+1 (800) 555-0188', voice: 'meridian', language: 'English', pace: 'normal',
        style: '', skip_intro: false, record: true, actions: true, greet_first: false,
        task: 'Ask billing about a duplicate $19 charge. Never guess a PIN or card number.',
        facts: 'Name on account: Matthew Yin'
      }, 'guardrails');
    } else if (sc === 'inbound') {
      view('receptionist');
      runInboundGateTest('dental');
    }
  });
});

$('demo').addEventListener('click', () => {
  const sample = state.calls[0];
  if (!sample) return;
  activeId = sample.call_id;
  renderCall(sample);
  view('call');
});

// ---- Inbound Receptionist + 6-Step Refusal Gate ----
function evaluateInboundGate(callerRaw) {
  const rx = state.rx;
  const caller = callerRaw.replace(/[^+\d]/g, '').replace(/^(\d{10})$/, '+1$1');
  const checks = [
    { n: '1. Switch', ok: rx.enabled, failReason: 'The receptionist was switched off.', okText: 'Receptionist ON' },
    {
      n: '2. Allowlist',
      ok: !rx.settings.allowed_callers.length || rx.settings.allowed_callers.includes(caller),
      failReason: "The caller's number is not in the allowed list.",
      okText: rx.settings.allowed_callers.length ? 'Caller matched' : 'Open to anyone'
    },
    { n: '3. OpenAI key', ok: state.checks.OpenAI.ok, failReason: 'OPENAI_API_KEY is not set.', okText: 'Key configured' },
    { n: '4. Call lock', ok: !liveRun, failReason: 'Another call was in progress.', okText: 'Line idle' },
    { n: '5. Connections', ok: state.checks.Twilio.ok && state.checks['Call connection'].ok && state.checks.OpenAI.ok, failReason: 'A connection check was failing.', okText: 'All reachable' },
    { n: '6. Daily cap', ok: rx.usedSecondsToday < rx.settings.daily_cap_minutes * 60, failReason: 'The daily limit on inbound minutes was reached.', okText: `${formatTime(rx.usedSecondsToday)} / ${rx.settings.daily_cap_minutes}m` }
  ];

  let blocked = null;
  const steps = checks.map((c) => {
    if (blocked) return { ...c, state: 'skip', detail: 'Skipped' };
    if (!c.ok) { blocked = c; return { ...c, state: 'fail', detail: c.failReason }; }
    return { ...c, state: 'pass', detail: c.okText };
  });
  return { allowed: !blocked, failed: blocked, steps, caller };
}

function renderGateSteps(callerRaw) {
  const res = evaluateInboundGate(callerRaw || $('sim-caller').value);
  const box = $('gate-steps');
  box.replaceChildren();
  for (const s of res.steps) {
    const item = el('div', undefined, 'gate-step ' + s.state);
    item.append(el('strong', s.n), el('span', s.detail));
    box.append(item);
  }
  return res;
}

function renderReceptionist() {
  const rx = state.rx;
  const status = !rx.enabled ? 'off' : !rx.webhookMatches ? 'mismatch' : 'on';
  const badge = $('rx-status');
  badge.textContent = status === 'on' ? 'On' : status === 'off' ? 'Off' : 'On, webhook does not match';
  badge.className = 'status-badge' + (status === 'on' ? ' success' : status === 'mismatch' ? ' attention' : '');
  $('receptionist-dot').className = status === 'on' ? 'ok' : status === 'mismatch' ? 'warn' : '';
  $('rx-enabled').checked = rx.enabled;
  $('rx-repair').hidden = status !== 'mismatch';
  $('rx-message').textContent = status === 'on'
    ? `Answering calls to ${rx.number}. Switching off puts the number’s previous Twilio webhook back.`
    : status === 'mismatch'
      ? `The receptionist is on, but Twilio points ${rx.number} at ${rx.webhookHost} (old ngrok URL). Click below to repair.`
      : `The receptionist is off. Incoming calls hear "${rx.settings.unavailable_message}".`;

  const facts = $('rx-facts');
  facts.replaceChildren();
  const rows = [
    ['Phone number answered', rx.number],
    ['Voice webhook in Twilio', `${rx.webhookHost} (${rx.webhookMatches ? 'this app' : 'does not match'})`],
    ['Public address of this app', rx.expectedHost],
    ['Inbound time used today', `${formatTime(rx.usedSecondsToday)} of ${rx.settings.daily_cap_minutes} minutes`]
  ];
  for (const [k, v] of rows) facts.append(el('dt', k), el('dd', v));

  const logBox = $('rx-log');
  logBox.replaceChildren();
  if (!rx.log.length) logBox.append(el('p', 'No inbound calls yet.', 'muted'));
  for (const entry of rx.log) {
    const row = el('div', undefined, 'rx-log-row');
    row.append(el('span', new Date(entry.at).toLocaleString(), 'muted'), el('strong', entry.caller), el('span', entry.reason_text));
    if (entry.answered && entry.call_id) {
      const open = el('button', 'Open the call →', 'text-button');
      open.type = 'button';
      open.onclick = () => {
        const found = state.calls.find((c) => c.call_id === entry.call_id);
        if (found) { activeId = found.call_id; renderCall(found); view('call'); }
      };
      row.append(open);
    }
    logBox.append(row);
  }
  renderGateSteps($('sim-caller').value);
}

function runInboundGateTest(scenarioOverride) {
  const callerInput = $('sim-caller').value.trim() || '+1 (646) 555-0172';
  const res = renderGateSteps(callerInput);
  if (!res.allowed) {
    state.rx.log.unshift({
      at: new Date().toISOString(),
      caller: maskNumber(res.caller),
      answered: false,
      call_id: null,
      reason_text: `Refused at ${res.failed.n}: ${res.failed.failReason} (Twilio read "${state.rx.settings.unavailable_message}")`
    });
    renderReceptionist();
    notify(`Inbound call refused at ${res.failed.n}: ${res.failed.failReason}`);
    return;
  }
  notify('');
  const s = state.rx.settings;
  startSimulatedCall({
    direction: 'inbound',
    caller: res.caller,
    to: state.rx.number,
    voice: s.voice,
    language: s.language,
    pace: s.pace,
    style: s.style,
    record: s.record,
    actions: true,
    task: `Inbound receptionist for ${s.business_name}. Collect: ${s.collect.replace(/\n/g, ', ')}.`
  }, scenarioOverride || $('sim-scenario').value);
  state.rx.log.unshift({
    at: new Date().toISOString(),
    caller: maskNumber(res.caller),
    answered: true,
    call_id: activeId,
    reason_text: 'Answered by the receptionist.'
  });
  renderReceptionist();
}

$('rx-enabled').addEventListener('change', () => {
  const box = $('rx-enabled');
  if (!box.checked) {
    state.rx.enabled = false;
    state.rx.webhookMatches = true;
    state.rx.webhookHost = state.rx.expectedHost;
    renderReceptionist();
    return;
  }
  box.checked = false;
  $('rx-confirm-text').textContent = `This sets the voice webhook of ${state.rx.number} in Twilio to this app (${state.rx.expectedHost}/twilio/voice), up to ${state.rx.settings.max_minutes} minutes per call and ${state.rx.settings.daily_cap_minutes} minutes per day.`;
  $('rx-dialog').showModal();
});
$('rx-cancel').addEventListener('click', () => $('rx-dialog').close());
$('rx-confirm').addEventListener('click', () => {
  $('rx-dialog').close();
  state.rx.enabled = true;
  state.rx.webhookMatches = true;
  state.rx.webhookHost = state.rx.expectedHost;
  renderReceptionist();
});
$('rx-simulate-mismatch').addEventListener('click', () => {
  state.rx.enabled = true;
  state.rx.webhookMatches = false;
  state.rx.webhookHost = 'stale-9a21.ngrok-free.app';
  renderReceptionist();
});
$('rx-repair').addEventListener('click', () => {
  state.rx.webhookMatches = true;
  state.rx.webhookHost = state.rx.expectedHost;
  renderReceptionist();
  notify('Twilio voice webhook re-pointed at current public address.');
  setTimeout(() => notify(''), 2500);
});
$('rx-simulate-call').addEventListener('click', () => runInboundGateTest());
$('run-inbound-test').addEventListener('click', () => runInboundGateTest());
$('sim-caller').addEventListener('input', () => renderGateSteps($('sim-caller').value));

$('rx-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const s = state.rx.settings;
  s.business_name = $('rx-business').value.trim() || 'Riverside Dental';
  s.description = $('rx-description').value.trim();
  s.opening = $('rx-opening').value.trim();
  s.hours = $('rx-hours').value.trim();
  s.collect = $('rx-collect').value.trim();
  s.info = $('rx-info').value.trim();
  s.limits = $('rx-limits').value.trim();
  s.language = $('rx-language').value;
  s.voice = $('rx-voice').value;
  s.pace = $('rx-pace').value;
  s.style = $('rx-style').value.trim();
  s.max_minutes = Math.max(1, Math.min(30, Number($('rx-max-minutes').value) || 5));
  s.daily_cap_minutes = Math.max(1, Math.min(1440, Number($('rx-daily-cap').value) || 60));
  s.allowed_callers = $('rx-allowed').value.split(/[\n,;]+/).map((x) => x.replace(/[^+\d]/g, '').replace(/^(\d{10})$/, '+1$1')).filter(Boolean);
  s.unavailable_message = $('rx-unavailable').value.trim() || 'No one can take your call right now, so please try again later.';
  s.record = $('rx-record').checked;
  s.recorded_notice = $('rx-notice').checked;
  s.summary = $('rx-summary').checked;
  $('rx-save-note').textContent = 'Saved in sandbox session. Next simulated inbound call will use these settings.';
  renderReceptionist();
});

$('rx-language').addEventListener('change', () => {
  const matches = voicesForLanguage($('rx-language').value);
  const voice = $('rx-voice');
  if (matches.length && !matches.includes(voice.value)) voice.value = matches[0];
  else if (!matches.length) voice.value = 'default';
});
$('rx-record').addEventListener('change', () => {
  $('rx-notice').disabled = !$('rx-record').checked;
});

// ---- Init ----
fillVoiceSelect($('live-voice'));
fillVoiceSelect($('rx-voice'));
updateVoiceHelp(false);
seedCalls();
updateCallGate();
renderHistory();
renderReceptionist();
renderConnections();
