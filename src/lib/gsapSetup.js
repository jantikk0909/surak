import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

// GSAP плагиндерін қосымша деңгейінде бір рет тіркейміз
gsap.registerPlugin(
  useGSAP,
  DrawSVGPlugin,
  CustomEase,
  CustomWiggle,
  Physics2DPlugin,
  ScrollTrigger,
  ScrollToPlugin
);

export const QUIZ_SPRING_EASE = CustomEase.create(
  'quizSpring',
  'M0,0 C0.16,0 0.24,1.05 0.54,1.01 0.76,0.99 0.88,1 1,1'
);

export const WRONG_WIGGLE_EASE = CustomWiggle.create('wrongWiggle', {
  wiggles: 4,
  type: 'easeOut',
});

// Ортақ медиа-сұраныстар (сенсорлық экранды және reduced-motion режимін анықтау)
export const GSAP_MEDIA_QUERIES = {
  desktopFinePointer: '(min-width: 900px) and (hover: hover) and (pointer: fine)',
  reduceMotion: '(prefers-reduced-motion: reduce)',
};

// Ортақ жылдам анимация ұзақтықтары (секундпен)
export const QUIZ_TIMINGS = {
  fastEnter: 0.22,
  cardEnter: 0.26,
  cellStagger: 0.026,
  optionStagger: 0.028,
  feedback: 0.3,
};

gsap.defaults({
  duration: 0.3,
  ease: 'power2.out',
});

export function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(GSAP_MEDIA_QUERIES.reduceMotion).matches;
}

export function canUseFinePointerTilt() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return (
    !isReducedMotionPreferred() &&
    window.matchMedia(GSAP_MEDIA_QUERIES.desktopFinePointer).matches
  );
}

/** ScrollToPlugin көмегімен беттің жоғарғы бөлігіне жұмсақ әрі жылдам өту */
export function smoothScrollToTop() {
  if (typeof window === 'undefined') return;
  if (isReducedMotionPreferred()) {
    window.scrollTo(0, 0);
    return;
  }
  gsap.to(window, {
    duration: 0.32,
    scrollTo: { y: 0, autoKill: true },
    ease: 'power2.out',
    overwrite: 'auto',
  });
}

/**
 * Таймер прогресіне қарай түсті интерполяциялау (gsap.utils.interpolate),
 * ал соңғы 5 секундта міндетті түрде қызыл түсті қайтарады.
 */
const safeProgressColor = gsap.utils.interpolate([
  '#f59e0b',
  '#0ea5e9',
  '#4f46e5',
]);

export function getTimerInterpolatedColor(progressRatio, isDanger) {
  if (isDanger) {
    return '#ef4444';
  }
  return safeProgressColor(gsap.utils.clamp(0, 1, progressRatio));
}

export {
  gsap,
  useGSAP,
  DrawSVGPlugin,
  CustomEase,
  CustomWiggle,
  Physics2DPlugin,
  ScrollTrigger,
  ScrollToPlugin,
};
