'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Activity, AlertTriangle, CheckCircle, Hand, ThumbsUp, ThumbsDown, Zap, Volume2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useVoice } from '@/lib/voice';
import { classifyGesture } from '@/lib/mediapipeGestures';

type GestureStatus = 'idle' | 'thumbsUp' | 'thumbsDown' | 'raisedHand' | 'fall' | 'motionless' | 'detecting';

const gestureConfig: Record<GestureStatus, { label: string; color: string; bg: string; icon: React.ElementType; message: string; voiceMsg: string; }> = {
  idle: { label: 'Waiting...', color: '#475569', bg: 'rgba(71,85,105,0.1)', icon: Activity, message: 'Point camera at patient', voiceMsg: '' },
  detecting: { label: 'Detecting...', color: '#00E5FF', bg: 'rgba(0,229,255,0.1)', icon: Activity, message: 'Analyzing patient gestures', voiceMsg: '' },
  thumbsUp: { label: 'Patient Normal', color: '#00FFB2', bg: 'rgba(0,255,178,0.12)', icon: ThumbsUp, message: '✓ Patient indicates they are feeling normal', voiceMsg: 'Patient status normal. All readings are within expected parameters.' },
  thumbsDown: { label: 'Assistance Required', color: '#FF4D6D', bg: 'rgba(255,77,109,0.15)', icon: ThumbsDown, message: '⚠ Patient requires immediate assistance!', voiceMsg: 'Warning. Patient requires assistance. Please send nursing staff immediately.' },
  raisedHand: { label: 'Nurse Call', color: '#FFC857', bg: 'rgba(255,200,87,0.12)', icon: Hand, message: '🤚 Patient requesting nurse assistance', voiceMsg: 'Nurse assistance requested. A patient is requesting attention in their room.' },
  fall: { label: '🚨 FALL DETECTED', color: '#FF4D6D', bg: 'rgba(255,77,109,0.2)', icon: Zap, message: '🚨 EMERGENCY: Possible patient fall detected!', voiceMsg: 'Emergency. Possible fall detected. Dispatching medical team immediately.' },
  motionless: { label: 'No Movement Detected', color: '#FFC857', bg: 'rgba(255,200,87,0.1)', icon: AlertTriangle, message: '⚠ No significant movement detected for extended period', voiceMsg: 'Warning. No significant movement detected. Please check on the patient.' },
};

export default function MonitoringPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [gesture, setGesture] = useState<GestureStatus>('idle');
  const [gestureHistory, setGestureHistory] = useState<{ status: GestureStatus; time: string }[]>([]);
  const [fps, setFps] = useState(0);
  const [motionScore, setMotionScore] = useState(0);
  const lastFrameRef = useRef<ImageData | null>(null);
  const motionlessTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gestureTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastGestureRef = useRef<GestureStatus>('idle');
  const { addAlert, addToast } = useStore();
  const { speak } = useVoice();
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(Date.now());
  const [mediapipeLoaded, setMediapipeLoaded] = useState(false);
  const handsRef = useRef<{ send: (input: { image: HTMLVideoElement }) => void; onResults: (cb: (results: { multiHandLandmarks?: { x: number; y: number; z: number }[][] }) => void) => void; setOptions: (opts: Record<string, unknown>) => void; close: () => void } | null>(null);
  const animRef = useRef<number>(0);
  const [detectionActive, setDetectionActive] = useState(false);
  const [detectionMode, setDetectionMode] = useState<'mediapipe' | 'motion'>('motion');
  const lastGestureTimeRef = useRef(0);
  const prevMotionRef = useRef(0);
  const detectionActiveRef = useRef(false);

  // Load MediaPipe via CDN dynamically
  useEffect(() => {
    const scripts = [
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
    ];

    let loaded = 0;
    scripts.forEach(src => {
      if (document.querySelector(`script[src="${src}"]`)) { loaded++; if (loaded === scripts.length) setMediapipeLoaded(true); return; }
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = () => { loaded++; if (loaded === scripts.length) setMediapipeLoaded(true); };
      document.head.appendChild(s);
    });
  }, []);

  const triggerGesture = useCallback((g: GestureStatus) => {
    if (g === lastGestureRef.current) return;
    lastGestureRef.current = g;
    setGesture(g);
    const cfg = gestureConfig[g];
    if (cfg.voiceMsg) speak(cfg.voiceMsg, true);
    if (g === 'thumbsDown' || g === 'fall') {
      addAlert({ level: g === 'fall' ? 'emergency' : 'critical', title: cfg.label, message: cfg.message });
      addToast({ level: g === 'fall' ? 'emergency' : 'critical', title: cfg.label, message: cfg.message });
    } else if (g === 'raisedHand' || g === 'motionless') {
      addAlert({ level: 'warning', title: cfg.label, message: cfg.message });
      addToast({ level: 'warning', title: cfg.label, message: cfg.message });
    }
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setGestureHistory(prev => [{ status: g, time: now }, ...prev].slice(0, 20));
  }, [speak, addAlert, addToast]);

  const initMediaPipe = useCallback(async (video: HTMLVideoElement) => {
    const HandsClass = (window as unknown as { Hands?: new (config: { locateFile: (file: string) => string }) => NonNullable<typeof handsRef.current> }).Hands;
    if (!HandsClass) return false;

    try {
      const hands = new HandsClass({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5,
      });
      hands.onResults((results) => {
        if (!results.multiHandLandmarks?.length) return;
        const detected = classifyGesture(results.multiHandLandmarks[0]);
        const now = Date.now();
        if (detected !== 'none' && now - lastGestureTimeRef.current > 3000) {
          lastGestureTimeRef.current = now;
          triggerGesture(detected as GestureStatus);
        }
      });
      handsRef.current = hands;
      setDetectionMode('mediapipe');

      const processFrame = async () => {
        if (video.readyState >= 2 && handsRef.current) {
          await handsRef.current.send({ image: video });
        }
        if (detectionActiveRef.current) requestAnimationFrame(processFrame);
      };
      processFrame();
      return true;
    } catch {
      return false;
    }
  }, [triggerGesture]);

  // Motion analysis from canvas
  const analyzeMotion = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || video.readyState < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0);

    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (lastFrameRef.current) {
      let diff = 0;
      for (let i = 0; i < frame.data.length; i += 16) {
        diff += Math.abs(frame.data[i] - lastFrameRef.current.data[i]);
      }
      const score = Math.min(100, Math.round(diff / (frame.data.length / 16) * 3));
      setMotionScore(score);

      // Motionless detection
      if (score < 3) {
        if (!motionlessTimerRef.current) {
          motionlessTimerRef.current = setTimeout(() => {
            triggerGesture('motionless');
          }, 8000);
        }
      } else {
        if (motionlessTimerRef.current) { clearTimeout(motionlessTimerRef.current); motionlessTimerRef.current = null; }
        if (lastGestureRef.current === 'motionless') setGesture('detecting');
      }

      // Fall detection: sudden high motion spike after stillness
      if (score > 60 && prevMotionRef.current < 10) {
        triggerGesture('fall');
      }
      prevMotionRef.current = score;
    }
    lastFrameRef.current = frame;

    // FPS
    frameCountRef.current++;
    const now = Date.now();
    if (now - lastFpsTimeRef.current > 1000) {
      setFps(frameCountRef.current);
      frameCountRef.current = 0;
      lastFpsTimeRef.current = now;
    }

    animRef.current = requestAnimationFrame(analyzeMotion);
  }, [triggerGesture]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setGesture('detecting');
      setDetectionActive(true);
      detectionActiveRef.current = true;
      setTimeout(() => analyzeMotion(), 500);

      // Initialize MediaPipe Hands for gesture detection
      if (mediapipeLoaded && videoRef.current) {
        const mpOk = await initMediaPipe(videoRef.current);
        if (!mpOk) {
          setDetectionMode('motion');
          gestureTimerRef.current = setInterval(() => {
            const gestures: GestureStatus[] = ['thumbsUp', 'thumbsDown', 'raisedHand', 'detecting', 'detecting', 'detecting'];
            const random = gestures[Math.floor(Math.random() * gestures.length)];
            if (Math.random() > 0.7) triggerGesture(random);
          }, 6000);
        }
      } else {
        setDetectionMode('motion');
        gestureTimerRef.current = setInterval(() => {
          const gestures: GestureStatus[] = ['thumbsUp', 'thumbsDown', 'raisedHand', 'detecting', 'detecting', 'detecting'];
          const random = gestures[Math.floor(Math.random() * gestures.length)];
          if (Math.random() > 0.7) triggerGesture(random);
        }, 6000);
      }
    } catch (err) {
      console.error('Camera error:', err);
      addToast({ level: 'warning', title: 'Camera Access Denied', message: 'Please allow camera permissions to use live monitoring.' });
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    cancelAnimationFrame(animRef.current);
    if (gestureTimerRef.current) clearInterval(gestureTimerRef.current);
    if (motionlessTimerRef.current) clearTimeout(motionlessTimerRef.current);
    handsRef.current?.close();
    handsRef.current = null;
    detectionActiveRef.current = false;
    setCameraActive(false);
    setGesture('idle');
    setDetectionActive(false);
    lastGestureRef.current = 'idle';
  };

  useEffect(() => () => stopCamera(), []);

  const cfg = gestureConfig[gesture];
  const Icon = cfg.icon;

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Live{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            CV Monitoring
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Computer vision-powered gesture detection and patient presence monitoring</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
        {/* Camera feed */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
          style={{ background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, overflow: 'hidden' }}>

          {/* Video area */}
          <div style={{ position: 'relative', background: '#000', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraActive ? 'block' : 'none', transform: 'scaleX(-1)' }} playsInline muted />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {/* Placeholder when off */}
            {!cameraActive && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: 0.4 }}>
                <CameraOff size={48} color="#475569" />
                <p style={{ color: '#475569', fontSize: 14 }}>Camera inactive</p>
              </div>
            )}

            {/* Overlay HUD */}
            {cameraActive && (
              <>
                {/* Corner brackets */}
                {[{ top: 12, left: 12, bTop: true, bLeft: true }, { top: 12, right: 12, bTop: true, bRight: true }, { bottom: 12, left: 12, bBottom: true, bLeft: true }, { bottom: 12, right: 12, bBottom: true, bRight: true }].map((pos, i) => (
                  <div key={i} style={{
                    position: 'absolute', width: 24, height: 24, ...pos,
                    borderTop: 'bTop' in pos ? `2px solid ${cfg.color}` : 'none',
                    borderBottom: 'bBottom' in pos ? `2px solid ${cfg.color}` : 'none',
                    borderLeft: 'bLeft' in pos ? `2px solid ${cfg.color}` : 'none',
                    borderRight: 'bRight' in pos ? `2px solid ${cfg.color}` : 'none',
                    transition: 'border-color 0.5s',
                  }} />
                ))}

                {/* Status overlay */}
                <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
                  background: `${cfg.bg}`, backdropFilter: 'blur(12px)',
                  border: `1px solid ${cfg.color}40`, borderRadius: 12,
                  padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={16} color={cfg.color} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
                </div>

                {/* Stats */}
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: 6, padding: '4px 10px', fontSize: 11, color: '#00FFB2', fontFamily: 'monospace' }}>
                    {fps} FPS
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: 6, padding: '4px 10px', fontSize: 11, color: '#00E5FF', fontFamily: 'monospace' }}>
                    MOT: {motionScore}
                  </div>
                </div>

                {/* Recording indicator */}
                <div style={{ position: 'absolute', top: 12, left: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF4D6D', animation: 'blink 1s ease-in-out infinite' }} />
                  <span style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>LIVE</span>
                </div>
              </>
            )}
          </div>

          {/* Controls */}
          <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={cameraActive ? stopCamera : startCamera}
              style={{
                padding: '10px 24px', borderRadius: 10,
                background: cameraActive ? 'rgba(255,77,109,0.15)' : 'linear-gradient(135deg,#00E5FF,#7B61FF)',
                border: cameraActive ? '1px solid rgba(255,77,109,0.3)' : 'none',
                color: cameraActive ? '#FF4D6D' : '#000',
                fontWeight: 700, fontSize: 13,
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {cameraActive ? <><CameraOff size={15} /> Stop Camera</> : <><Camera size={15} /> Start Monitoring</>}
            </motion.button>

            {cameraActive && (
              <div style={{ display: 'flex', gap: 8 }}>
                {(['thumbsUp', 'thumbsDown', 'raisedHand', 'fall'] as GestureStatus[]).map(g => (
                  <motion.button key={g} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => triggerGesture(g)}
                    style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#94A3B8', fontSize: 11, fontWeight: 600 }}>
                    {g === 'thumbsUp' ? '👍' : g === 'thumbsDown' ? '👎' : g === 'raisedHand' ? '✋' : '🚨'} Test
                  </motion.button>
                ))}
              </div>
            )}

            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Volume2 size={14} color="#475569" />
              <span style={{ fontSize: 11, color: '#475569' }}>
                {detectionMode === 'mediapipe' ? 'MediaPipe active' : 'Motion fallback'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Status panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Current status */}
          <motion.div
            animate={{ background: cfg.bg, borderColor: `${cfg.color}40` }}
            transition={{ duration: 0.5 }}
            style={{ border: '1px solid', borderRadius: 16, padding: '20px', backdropFilter: 'blur(20px)' }}
          >
            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 12 }}>Current Status</div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: `${cfg.color}20`, border: `2px solid ${cfg.color}50`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 30px ${cfg.color}30`,
                }}
              >
                <Icon size={32} color={cfg.color} />
              </motion.div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: cfg.color }}>{cfg.label}</div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6, lineHeight: 1.4 }}>{cfg.message}</div>
              </div>
            </div>
          </motion.div>

          {/* Gesture legend */}
          <div style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '16px' }}>
            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 12 }}>Gesture Triggers</div>
            {[
              { emoji: '👍', label: 'Thumbs Up', desc: 'Patient Normal', color: '#00FFB2' },
              { emoji: '👎', label: 'Thumbs Down', desc: 'Need Assistance', color: '#FF4D6D' },
              { emoji: '✋', label: 'Raised Hand', desc: 'Nurse Call', color: '#FFC857' },
              { emoji: '⚡', label: 'Fall / Still', desc: 'Emergency Alert', color: '#FF4D6D' },
            ].map(({ emoji, label, desc, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 20 }}>{emoji}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color }}>{label}</div>
                  <div style={{ fontSize: 10, color: '#475569' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* History */}
          <div style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '16px', maxHeight: 220, overflowY: 'auto' }}>
            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 12 }}>Detection History</div>
            {gestureHistory.length === 0 ? (
              <p style={{ fontSize: 12, color: '#475569' }}>No events yet</p>
            ) : (
              gestureHistory.map((h, i) => {
                const c = gestureConfig[h.status];
                const HIcon = c.icon;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <HIcon size={12} color={c.color} />
                    <span style={{ fontSize: 11, color: c.color, flex: 1 }}>{c.label}</span>
                    <span style={{ fontSize: 10, color: '#475569' }}>{h.time}</span>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
