import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  gsap,
  useGSAP,
  GSAP_MEDIA_QUERIES,
  QUIZ_TIMINGS,
  isReducedMotionPreferred,
} from '../lib/gsapSetup';
import { getSubjectTheme, QUESTION_TIME_SECONDS } from '../config/quizConfig';
import {
  SubjectEmblem,
  AnimatedStatusIcon,
  spawnPhysicsBurst,
} from './SubjectVisuals';
import {
  CheckCircleIcon,
  CrossCircleIcon,
  ClockIcon,
  TrophyIcon,
  RefreshIcon,
} from './Icons';

function getCellStatusMeta(attempt) {
  if (!attempt) {
    return {
      key: 'idle',
      label: 'Бос ұяшық',
      actionHint: 'Ашу →',
    };
  }
  if (attempt.status === 'correct') {
    return {
      key: 'correct',
      label: 'Дұрыс',
      actionHint: '+1 ұпай',
    };
  }
  if (attempt.status === 'wrong') {
    return {
      key: 'wrong',
      label: 'Қате',
      actionHint: '0 ұпай',
    };
  }
  return {
    key: 'timeout',
    label: 'Уақыт бітті',
    actionHint: '0 ұпай',
  };
}

export default function CellsGridScreen({
  questions,
  attempts,
  shouldPlayInitialIntro,
  onIntroPlayed,
  lastAnsweredId,
  onLastAnsweredAnimated,
  onSelectQuestion,
  onViewResults,
  onRestart,
}) {
  const containerRef = useRef(null);
  const trophyBurstRef = useRef(null);
  const cleanupBurstRef = useRef(null);

  const [focusedSubject, setFocusedSubject] = useState('ALL');

  const completedCount = Object.keys(attempts).length;
  const totalCount = questions.length;
  const allCompleted = completedCount === totalCount && totalCount > 0;

  const subjectsList = useMemo(
    () => ['ALL', ...Array.from(new Set(questions.map((q) => q.subject)))],
    [questions]
  );

  const stats = questions.reduce(
    (acc, q) => {
      const att = attempts[q.id];
      if (!att) acc.idle += 1;
      else if (att.status === 'correct') acc.correct += 1;
      else if (att.status === 'wrong') acc.wrong += 1;
      else acc.timeout += 1;
      return acc;
    },
    { idle: 0, correct: 0, wrong: 0, timeout: 0 }
  );

  // 1) Бастапқы кіріс (тек бірінші ашылғанда) және сұрақтан оралғанда соңғы жауап берілген ұяшықтың қысқа анимациясы
  const { contextSafe } = useGSAP(
    () => {
      const reduced = isReducedMotionPreferred();

      if (shouldPlayInitialIntro) {
        onIntroPlayed?.();

        if (!reduced) {
          const tl = gsap.timeline({
            defaults: { ease: 'power2.out', duration: QUIZ_TIMINGS.cardEnter },
          });

          tl.addLabel('intro', 0)
            .from(
              '.grid-hero',
              {
                y: -8,
                autoAlpha: 0,
                duration: QUIZ_TIMINGS.fastEnter,
                clearProps: 'transform,opacity,visibility',
              },
              'intro'
            )
            .from(
              '.quiz-cell',
              {
                y: 12,
                scale: 0.97,
                autoAlpha: 0,
                stagger: QUIZ_TIMINGS.cellStagger,
                clearProps: 'transform,opacity,visibility',
              },
              'intro+=0.03'
            );
        }
      } else if (lastAnsweredId) {
        const recentStatus = attempts[lastAnsweredId]?.status;
        const recentEl = containerRef.current?.querySelector(
          `[data-cell-id="${lastAnsweredId}"]`
        );

        if (!reduced && recentEl) {
          const statusEl = recentEl.querySelector('.cell-status');
          const tl = gsap.timeline({
            defaults: { ease: 'power2.out' },
            onComplete: () => {
              onLastAnsweredAnimated?.();
            },
          });

          if (recentStatus === 'correct') {
            tl.fromTo(
              recentEl,
              { scale: 0.95, y: 4 },
              {
                scale: 1,
                y: 0,
                duration: 0.32,
                ease: 'back.out(2.4)',
                clearProps: 'transform',
              }
            );
          } else if (recentStatus === 'wrong') {
            tl.fromTo(
              recentEl,
              { x: 0 },
              {
                x: 8,
                duration: 0.3,
                ease: 'wrongWiggle',
                clearProps: 'transform',
              }
            );
          } else {
            tl.fromTo(
              recentEl,
              { scale: 1.04 },
              {
                scale: 1,
                duration: 0.28,
                ease: 'power2.out',
                clearProps: 'transform',
              }
            );
          }

          if (statusEl) {
            tl.fromTo(
              statusEl,
              { scale: 0.9, autoAlpha: 0.5 },
              {
                scale: 1,
                autoAlpha: 1,
                duration: 0.24,
                ease: 'back.out(2)',
                clearProps: 'transform,opacity,visibility',
              },
              0.04
            );
          }
        } else {
          onLastAnsweredAnimated?.();
        }
      }

      if (allCompleted && !reduced) {
        gsap.from('.complete-banner', {
          y: 10,
          autoAlpha: 0,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
          onComplete: () => {
            if (trophyBurstRef.current) {
              cleanupBurstRef.current?.();
              cleanupBurstRef.current = spawnPhysicsBurst(
                trophyBurstRef.current,
                16
              );
            }
          },
        });
      }

      return () => {
        cleanupBurstRef.current?.();
        cleanupBurstRef.current = null;
      };
    },
    { scope: containerRef }
  );

  // 2) Курсорға арналған 3D еңкею — тек hover + fine pointer құрылғыларында (сенсорлық экранда толық өшіріледі)
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        canTilt: GSAP_MEDIA_QUERIES.desktopFinePointer,
        reduceMotion: GSAP_MEDIA_QUERIES.reduceMotion,
      },
      (ctx) => {
        const { canTilt, reduceMotion } = ctx.conditions;
        if (!canTilt || reduceMotion || !containerRef.current) {
          return undefined;
        }

        const idleCells = gsap.utils.toArray(
          '.quiz-cell--idle',
          containerRef.current
        );

        const mapTiltX = gsap.utils.pipe(
          gsap.utils.clamp(0, 1),
          gsap.utils.mapRange(0, 1, 6, -6)
        );
        const mapTiltY = gsap.utils.pipe(
          gsap.utils.clamp(0, 1),
          gsap.utils.mapRange(0, 1, -6, 6)
        );

        const cleanups = [];

        idleCells.forEach((cell) => {
          gsap.set(cell, { transformPerspective: 820 });
          const rotXTo = gsap.quickTo(cell, 'rotationX', {
            duration: 0.24,
            ease: 'power3.out',
          });
          const rotYTo = gsap.quickTo(cell, 'rotationY', {
            duration: 0.24,
            ease: 'power3.out',
          });
          const liftTo = gsap.quickTo(cell, 'y', {
            duration: 0.2,
            ease: 'power2.out',
          });

          const onMove = (e) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            const rect = cell.getBoundingClientRect();
            const nx = gsap.utils.normalize(rect.left, rect.right, e.clientX);
            const ny = gsap.utils.normalize(rect.top, rect.bottom, e.clientY);
            rotXTo(mapTiltX(ny));
            rotYTo(mapTiltY(nx));
            liftTo(-3);
            cell.style.setProperty('--sheen-x', `${Math.round(nx * 100)}%`);
            cell.style.setProperty('--sheen-y', `${Math.round(ny * 100)}%`);
          };

          const onLeave = () => {
            rotXTo(0);
            rotYTo(0);
            liftTo(0);
          };

          cell.addEventListener('pointermove', onMove);
          cell.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            cell.removeEventListener('pointermove', onMove);
            cell.removeEventListener('pointerleave', onLeave);
          });
        });

        return () => {
          cleanups.forEach((fn) => fn());
        };
      },
      containerRef
    );

    return () => mm.revert();
  }, [completedCount]);

  // Пән бойынша визуалды фокустау
  const handleSubjectFocus = contextSafe((subject) => {
    setFocusedSubject(subject);
    if (!containerRef.current) return;

    const cells = gsap.utils.toArray('.quiz-cell', containerRef.current);
    const reduced = isReducedMotionPreferred();

    cells.forEach((cell) => {
      const cellSubj = cell.getAttribute('data-subject');
      const isMatch = subject === 'ALL' || cellSubj === subject;

      if (reduced) {
        gsap.set(cell, {
          autoAlpha: isMatch ? 1 : 0.45,
          scale: 1,
        });
      } else {
        gsap.to(cell, {
          autoAlpha: isMatch ? 1 : 0.42,
          scale: isMatch ? 1 : 0.98,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    });
  });

  const handleCellClick = contextSafe((questionId, event) => {
    if (attempts[questionId]) return;
    const target = event.currentTarget;

    if (isReducedMotionPreferred()) {
      onSelectQuestion(questionId);
      return;
    }

    gsap.to(target, {
      scale: 0.95,
      rotationX: 0,
      rotationY: 0,
      duration: 0.1,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        onSelectQuestion(questionId);
      },
    });
  });

  return (
    <section
      ref={containerRef}
      className="screen screen--grid"
      aria-labelledby="cells-heading"
    >
      <div className="grid-hero">
        <div className="grid-hero__top">
          <div className="grid-hero__info">
            <h2 id="cells-heading" className="grid-hero__title">
              Ұяшықты таңдап, сұраққа жауап беріңіз
            </h2>
            <p className="grid-hero__subtitle">
              Кез келген бос ұяшықтан бастауға болады. Әр сұраққа{' '}
              <strong>{QUESTION_TIME_SECONDS} секунд</strong> және{' '}
              <strong>бір мүмкіндік</strong> беріледі.
            </p>
          </div>

          <div className="status-legend" aria-label="Мәртебе көрсеткіштері">
            <span className="legend-chip legend-chip--idle">
              Бос: <strong>{stats.idle}</strong>
            </span>
            <span className="legend-chip legend-chip--correct">
              <CheckCircleIcon className="icon icon--sm" />
              Дұрыс: <strong>{stats.correct}</strong>
            </span>
            <span className="legend-chip legend-chip--wrong">
              <CrossCircleIcon className="icon icon--sm" />
              Қате: <strong>{stats.wrong}</strong>
            </span>
            <span className="legend-chip legend-chip--timeout">
              <ClockIcon className="icon icon--sm" />
              Уақыт бітті: <strong>{stats.timeout}</strong>
            </span>
          </div>
        </div>

        <div
          className="subject-filter-bar"
          role="toolbar"
          aria-label="Пәндер бойынша ерекшелеу"
        >
          {subjectsList.map((subj) => {
            const isActive = focusedSubject === subj;
            const theme = subj !== 'ALL' ? getSubjectTheme(subj) : null;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => handleSubjectFocus(subj)}
                aria-pressed={isActive}
                className={`filter-chip ${isActive ? 'filter-chip--active' : ''}`}
                style={
                  theme && isActive
                    ? {
                        '--chip-accent': theme.accent,
                      }
                    : undefined
                }
              >
                {subj === 'ALL' ? 'Барлық пәндер (10)' : subj}
              </button>
            );
          })}
        </div>
      </div>

      {allCompleted && (
        <div
          className="complete-banner"
          role="region"
          aria-label="Тест аяқталды"
        >
          <div className="complete-banner__content">
            <div className="complete-banner__icon-wrap">
              <div
                ref={trophyBurstRef}
                className="particle-anchor"
                aria-hidden="true"
              />
              <div className="complete-banner__icon" aria-hidden="true">
                <TrophyIcon className="icon icon--lg" />
              </div>
            </div>
            <div>
              <h3 className="complete-banner__title">
                Барлық {totalCount} сұрақ аяқталды!
              </h3>
              <p className="complete-banner__desc">
                Жалпы ұпайыңызды және әр сұрақтың толық талдауын көре аласыз.
              </p>
            </div>
          </div>

          <div className="complete-banner__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={onViewResults}
            >
              <TrophyIcon className="icon" />
              <span>Нәтижені көру</span>
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onRestart}
            >
              <RefreshIcon className="icon" />
              <span>Қайта бастау</span>
            </button>
          </div>
        </div>
      )}

      <div className="cells-grid" role="list" aria-label="Сұрақ ұяшықтары">
        {questions.map((q) => {
          const attempt = attempts[q.id];
          const isCompleted = Boolean(attempt);
          const isJustAnswered = lastAnsweredId === q.id;
          const statusMeta = getCellStatusMeta(attempt);
          const subjectTheme = getSubjectTheme(q.subject);

          return (
            <div key={q.id} role="listitem" className="cells-grid__item">
              <button
                type="button"
                data-cell-id={q.id}
                data-subject={q.subject}
                disabled={isCompleted}
                onClick={(e) => handleCellClick(q.id, e)}
                className={`quiz-cell quiz-cell--${statusMeta.key}`}
                style={{ '--subject-accent': subjectTheme.accent }}
                aria-label={`Ұяшық ${q.id}, Пән: ${q.subject}, Мәртебесі: ${statusMeta.label}`}
              >
                <span className="quiz-cell__sheen" aria-hidden="true" />

                <div className="quiz-cell__top">
                  <span
                    className="subject-pill"
                    style={{
                      backgroundColor: subjectTheme.badgeBg,
                      color: subjectTheme.badgeText,
                      borderColor: subjectTheme.badgeBorder,
                    }}
                  >
                    {q.subject}
                  </span>
                  <span className="quiz-cell__hint">{statusMeta.actionHint}</span>
                </div>

                <div className="quiz-cell__center">
                  <span className="quiz-cell__number">{q.id}</span>
                  <div
                    className="quiz-cell__emblem"
                    style={{ color: subjectTheme.accent }}
                  >
                    <SubjectEmblem subject={q.subject} />
                  </div>
                </div>

                <div className={`cell-status cell-status--${statusMeta.key}`}>
                  {isCompleted && (
                    <AnimatedStatusIcon
                      status={statusMeta.key}
                      animate={isJustAnswered}
                      className="icon icon--sm"
                    />
                  )}
                  <span>{statusMeta.label}</span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
