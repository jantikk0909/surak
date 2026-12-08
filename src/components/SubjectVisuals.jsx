import React, { useEffect, useRef } from 'react';
import {
  gsap,
  useGSAP,
  GSAP_MEDIA_QUERIES,
  isReducedMotionPreferred,
} from '../lib/gsapSetup';

/**
 * Пәндерге арналған бір сегментті векторлық SVG эмблемалары
 */
export function SubjectEmblem({ subject, className = 'subject-emblem' }) {
  if (subject === 'Физика') {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <ellipse
          className="draw-stroke"
          cx="16"
          cy="16"
          rx="12"
          ry="5.2"
          transform="rotate(-30 16 16)"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <ellipse
          className="draw-stroke"
          cx="16"
          cy="16"
          rx="12"
          ry="5.2"
          transform="rotate(30 16 16)"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle cx="16" cy="16" r="2.3" fill="currentColor" />
      </svg>
    );
  }

  if (subject === 'Информатика') {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <polyline
          className="draw-stroke"
          points="11,10 5,16 11,22"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          className="draw-stroke"
          points="21,10 27,16 21,22"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          className="draw-stroke"
          x1="18"
          y1="8"
          x2="14"
          y2="24"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (subject === 'Биология') {
    return (
      <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          className="draw-stroke"
          d="M9 6C9 12 23 12 23 16C23 20 9 20 9 26"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
        <path
          className="draw-stroke"
          d="M23 6C23 12 9 12 9 16C9 20 23 20 23 26"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
        <line
          className="draw-stroke"
          x1="12"
          y1="10"
          x2="20"
          y2="10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          className="draw-stroke"
          x1="12"
          y1="22"
          x2="20"
          y2="22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <line
        className="draw-stroke"
        x1="5"
        y1="24"
        x2="27"
        y2="24"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        className="draw-stroke"
        x1="9"
        y1="27"
        x2="9"
        y2="6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        className="draw-stroke"
        d="M7 22C11 22 13 9 18 9C22 9 24 18 27 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * DrawSVGPlugin арқылы сызылатын мәртебе иконкасы (animate=false немесе reduced-motion кезінде бірден көрінеді)
 */
export function AnimatedStatusIcon({
  status,
  animate = true,
  className = 'icon',
}) {
  const svgRef = useRef(null);

  useGSAP(
    () => {
      if (!animate || isReducedMotionPreferred() || !svgRef.current) return;

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
      });

      tl.fromTo(
        '.status-svg-ring',
        { drawSVG: '0% 0%' },
        { drawSVG: '0% 100%', duration: 0.24 }
      ).fromTo(
        '.status-svg-mark',
        { drawSVG: '0% 0%' },
        { drawSVG: '0% 100%', duration: 0.2, stagger: 0.05 },
        '-=0.12'
      );
    },
    { scope: svgRef, dependencies: [status, animate] }
  );

  if (status === 'correct') {
    return (
      <svg ref={svgRef} className={className} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle
          className="status-svg-ring"
          cx="11"
          cy="11"
          r="9"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path
          className="status-svg-mark"
          d="M7.2 11.3L9.8 13.9L15.1 8.4"
          stroke="currentColor"
          strokeWidth="2.05"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (status === 'wrong') {
    return (
      <svg ref={svgRef} className={className} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle
          className="status-svg-ring"
          cx="11"
          cy="11"
          r="9"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <line
          className="status-svg-mark"
          x1="8"
          y1="8"
          x2="14"
          y2="14"
          stroke="currentColor"
          strokeWidth="2.05"
          strokeLinecap="round"
        />
        <line
          className="status-svg-mark"
          x1="14"
          y1="8"
          x2="8"
          y2="14"
          stroke="currentColor"
          strokeWidth="2.05"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg ref={svgRef} className={className} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle
        className="status-svg-ring"
        cx="11"
        cy="11"
        r="9"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <polyline
        className="status-svg-mark"
        points="11,6.4 11,11.2 14.3,13.1"
        stroke="currentColor"
        strokeWidth="2.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Атмосфералық фон:
 * - Сенсорлық емес десктопта ғана курсор ореолы (gsap.quickTo)
 * - prefers-reduced-motion қосулы кезде барлық қозғалыс өшіріледі
 */
export function AmbientBackdrop() {
  const rootRef = useRef(null);
  const spotlightRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        canHoverDesktop: GSAP_MEDIA_QUERIES.desktopFinePointer,
        reduceMotion: GSAP_MEDIA_QUERIES.reduceMotion,
      },
      (ctx) => {
        const { canHoverDesktop, reduceMotion } = ctx.conditions;
        if (reduceMotion) return undefined;

        gsap.to('.ambient-orb', {
          y: gsap.utils.distribute({
            base: -14,
            amount: 28,
            from: 'center',
          }),
          x: gsap.utils.distribute({
            base: -10,
            amount: 20,
            from: 'edges',
          }),
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: 0.6,
        });

        if (!canHoverDesktop || !spotlightRef.current) return undefined;

        const xTo = gsap.quickTo(spotlightRef.current, 'x', {
          duration: 0.45,
          ease: 'power3',
        });
        const yTo = gsap.quickTo(spotlightRef.current, 'y', {
          duration: 0.45,
          ease: 'power3',
        });

        const handlePointerMove = (e) => {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          xTo(e.clientX);
          yTo(e.clientY);
        };

        window.addEventListener('pointermove', handlePointerMove, {
          passive: true,
        });
        return () => {
          window.removeEventListener('pointermove', handlePointerMove);
        };
      },
      rootRef
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="quiz-bg-decor" aria-hidden="true">
      <div className="quiz-bg-grid" />
      <div ref={spotlightRef} className="quiz-bg-spotlight" />

      <svg className="ambient-svg-layer" viewBox="0 0 1440 900" fill="none">
        <g className="ambient-orb" opacity="0.42">
          <circle cx="170" cy="170" r="110" stroke="url(#gradIndigo)" strokeWidth="1.5" strokeDasharray="6 8" />
          <circle cx="170" cy="170" r="72" stroke="url(#gradIndigo)" strokeWidth="1" />
        </g>
        <g className="ambient-orb" opacity="0.38">
          <circle cx="1270" cy="210" r="130" stroke="url(#gradCyan)" strokeWidth="1.5" strokeDasharray="8 10" />
          <rect
            x="1215"
            y="155"
            width="110"
            height="110"
            rx="24"
            transform="rotate(18 1270 210)"
            stroke="url(#gradCyan)"
            strokeWidth="1"
          />
        </g>
        <g className="ambient-orb" opacity="0.34">
          <circle cx="240" cy="740" r="96" stroke="url(#gradEmerald)" strokeWidth="1.4" />
        </g>
        <g className="ambient-orb" opacity="0.32">
          <circle cx="1210" cy="720" r="86" stroke="url(#gradAmber)" strokeWidth="1.4" strokeDasharray="4 7" />
        </g>

        <defs>
          <linearGradient id="gradIndigo" x1="60" y1="60" x2="280" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" stopOpacity="0.42" />
            <stop offset="1" stopColor="#0EA5E9" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="gradCyan" x1="1140" y1="80" x2="1400" y2="340" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0284C7" stopOpacity="0.38" />
            <stop offset="1" stopColor="#6366F1" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="gradEmerald" x1="144" y1="644" x2="336" y2="836" gradientUnits="userSpaceOnUse">
            <stop stopColor="#10B981" stopOpacity="0.36" />
            <stop offset="1" stopColor="#10B981" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="gradAmber" x1="1124" y1="634" x2="1296" y2="806" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" stopOpacity="0.35" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0.04" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Physics2DPlugin бөлшектер шашуы — компонент тазаланғанда толық өшірілетін функция қайтарады
 */
const PALETTE = ['#4f46e5', '#10b981', '#0ea5e9', '#f59e0b', '#34d399'];

export function spawnPhysicsBurst(hostEl, count = 14) {
  if (!hostEl || isReducedMotionPreferred()) return () => {};

  const pickColor = gsap.utils.random(PALETTE, true);
  const pickVelocity = gsap.utils.random(140, 290, 5, true);
  const pickAngle = gsap.utils.random(-140, -40, 1, true);
  const pickSize = gsap.utils.random(5, 9, 1, true);
  const pickRotation = gsap.utils.random(-220, 220, 10, true);
  const pickDuration = gsap.utils.random(0.55, 0.85, 0.05, true);

  const particles = [];

  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    const size = pickSize();
    dot.className = 'physics-particle';
    dot.style.width = `${size}px`;
    dot.style.height = `${i % 3 === 0 ? size * 1.4 : size}px`;
    dot.style.borderRadius = i % 2 === 0 ? '999px' : '3px';
    dot.style.backgroundColor = pickColor();
    hostEl.appendChild(dot);
    particles.push(dot);

    gsap.fromTo(
      dot,
      {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
        rotation: 0,
      },
      {
        duration: pickDuration(),
        physics2D: {
          velocity: pickVelocity(),
          angle: pickAngle(),
          gravity: 560,
        },
        rotation: pickRotation(),
        scale: 0.15,
        autoAlpha: 0,
        ease: 'none',
        onComplete: () => {
          dot.remove();
        },
      }
    );
  }

  return () => {
    gsap.killTweensOf(particles);
    particles.forEach((p) => p.remove());
  };
}
