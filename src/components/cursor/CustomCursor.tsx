'use client';
import { useEffect, useRef, useState } from 'react';

interface TrailPoint { x: number; y: number; age: number; }
interface Ripple { x: number; y: number; id: number; age: number; }

export default function CustomCursor() {
  const innerRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [hovering, setHovering] = useState<'normal' | 'button' | 'card' | 'danger' | 'chart'>('normal');
  const posRef = useRef({ x: -100, y: -100 });
  const outerPosRef = useRef({ x: -100, y: -100 });
  const animRef = useRef<number>(0);
  const trailRef = useRef<TrailPoint[]>([]);
  const rippleIdRef = useRef(0);

  useEffect(() => {
    const inner = innerRef.current;
    const outer = outerRef.current;
    if (!inner || !outer) return;

    const onMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };

      trailRef.current = [
        { x: e.clientX, y: e.clientY, age: 0 },
        ...trailRef.current.slice(0, 9),
      ];
      setTrail([...trailRef.current]);

      // Check what we're hovering
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el) return;
      const tag = el.tagName.toLowerCase();
      const classes = el.className?.toString() || '';
      if (classes.includes('danger') || classes.includes('critical') || classes.includes('badge-critical')) {
        setHovering('danger');
      } else if (tag === 'button' || classes.includes('btn') || el.closest('button')) {
        setHovering('button');
      } else if (classes.includes('recharts') || el.closest('.recharts-wrapper')) {
        setHovering('chart');
      } else if (classes.includes('glass') || el.closest('[class*="card"]')) {
        setHovering('card');
      } else {
        setHovering('normal');
      }
    };

    const onClick = (e: MouseEvent) => {
      const id = ++rippleIdRef.current;
      setRipples(prev => [...prev, { x: e.clientX, y: e.clientY, id, age: 0 }]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
    };

    const animate = () => {
      // Smooth outer cursor following inner
      const dx = posRef.current.x - outerPosRef.current.x;
      const dy = posRef.current.y - outerPosRef.current.y;
      outerPosRef.current.x += dx * 0.12;
      outerPosRef.current.y += dy * 0.12;

      if (inner) {
        inner.style.transform = `translate(${posRef.current.x - 4}px, ${posRef.current.y - 4}px)`;
      }
      if (outer) {
        const size = hovering === 'button' ? 56 : hovering === 'card' ? 50 : 36;
        outer.style.transform = `translate(${outerPosRef.current.x - size / 2}px, ${outerPosRef.current.y - size / 2}px)`;
        outer.style.width = `${size}px`;
        outer.style.height = `${size}px`;
      }

      // Age trail
      trailRef.current = trailRef.current.map((p) => ({ ...p, age: p.age + 1 })).filter((p) => p.age < 10);

      animRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('click', onClick);
    animRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('click', onClick);
      cancelAnimationFrame(animRef.current);
    };
  }, [hovering]);

  const getOuterColor = () => {
    if (hovering === 'danger') return '#FF4D6D';
    if (hovering === 'chart') return '#00FFB2';
    if (hovering === 'button') return '#7B61FF';
    return '#00E5FF';
  };

  const getOuterGlow = () => {
    if (hovering === 'danger') return '0 0 20px rgba(255,77,109,0.6)';
    if (hovering === 'button') return '0 0 25px rgba(123,97,255,0.6)';
    return '0 0 20px rgba(0,229,255,0.4)';
  };

  return (
    <>
      {/* Click ripples */}
      {ripples.map((r) => (
        <div
          key={r.id}
          style={{
            position: 'fixed', pointerEvents: 'none', zIndex: 99996,
            left: r.x, top: r.y,
            width: 40, height: 40, borderRadius: '50%',
            border: `2px solid ${hovering === 'danger' ? '#FF4D6D' : '#00E5FF'}`,
            transform: 'translate(-50%, -50%)',
            animation: 'cursor-ripple 0.6s ease-out forwards',
          }}
        />
      ))}

      {/* Trail dots */}
      {trail.map((point, i) => (
        <div
          key={i}
          className="cursor-dot cursor-trail"
          style={{
            transform: `translate(${point.x - 3}px, ${point.y - 3}px)`,
            opacity: (1 - point.age / 10) * 0.4,
            background: hovering === 'danger' ? '#FF4D6D' : '#00E5FF',
            width: `${6 - i * 0.5}px`,
            height: `${6 - i * 0.5}px`,
            zIndex: 99998,
          }}
        />
      ))}

      {/* Inner dot */}
      <div
        ref={innerRef}
        className="cursor-dot cursor-inner"
        style={{
          background: hovering === 'danger' ? '#FF4D6D' : '#00E5FF',
          boxShadow: hovering === 'danger'
            ? '0 0 10px #FF4D6D, 0 0 20px rgba(255,77,109,0.5)'
            : '0 0 10px #00E5FF, 0 0 20px rgba(0,229,255,0.4)',
          zIndex: 99999,
        }}
      />

      {/* Outer ring */}
      <div
        ref={outerRef}
        className="cursor-dot cursor-outer"
        style={{
          borderColor: getOuterColor(),
          boxShadow: getOuterGlow(),
          zIndex: 99997,
          transition: 'width 0.2s, height 0.2s, border-color 0.2s, box-shadow 0.2s',
        }}
      />
    </>
  );
}
