import React, { useRef, useState } from 'react';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  smoothScrollToTop,
  isReducedMotionPreferred,
} from '../lib/gsapSetup';
import { POINTS_PER_CORRECT, getSubjectTheme } from '../config/quizConfig';
import {
  SubjectEmblem,
  AnimatedStatusIcon,
  spawnPhysicsBurst,
} from './SubjectVisuals';
import FormattedText from './FormattedText';
import {
  CheckCircleIcon,
  ClockIcon,
  CrossCircleIcon,
  GridIcon,
  RefreshIcon,
  TrophyIcon,
} from './Icons';

function getFeedbackSummary(score, total) {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.9) {
    return {
      heading: 'Керемет нәтиже!',
      subtitle: 'Сіз барлық пәндер бойынша өте жоғары дайындық көрсеттіңіз.',
    };
  }
  if (ratio >= 0.7) {
    return {
      heading: 'Жақсы нәтиже!',
      subtitle: 'Біліміңіз нық. Қателескен сұрақтарды төменнен шолып шығыңыз.',
    };
  }
  if (ratio >= 0.4) {
    return {
      heading: 'Орташа нәтиже',
      subtitle: 'Дұрыс жауаптарды қарап шығып, викторинаны қайта тапсырып көріңіз.',
    };
  }
  return {
    heading: 'Тағы жаттығып көріңіз!',
    subtitle: 'Төмендегі дұрыс жауаптармен танысып, ойынды қайта бастай аласыз.',
  };
}

function getResultBadge(attempt) {
  if (!attempt || attempt.status === 'timeout') {
    return {
      key: 'timeout',
      label: 'Уақыт бітті',
      pointsText: '0 ұпай',
    };
  }
  if (attempt.status === 'correct') {
    return {
      key: 'correct',
      label: 'Дұрыс',
      pointsText: `+${POINTS_PER_CORRECT} ұпай`,
    };
  }
  return {
    key: 'wrong',
    label: 'Қате',
    pointsText: '0 ұпай',
  };
}

export default function ResultsScreen({
  questions,
  attempts,
  shouldAnimateScore = true,
  onScoreAnimated,
  onRestart,
  onBackToGrid,
}) {
  const containerRef = useRef(null);
  const ringCircleRef = useRef(null);
  const burstAnchorRef = useRef(null);
  const cleanupBurstRef = useRef(null);
  const batchTriggersRef = useRef([]);
  const hasAnimatedScoreLocalRef = useRef(false);

  const [statusFilter, setStatusFilter] = useState('ALL');

  const totalCount = questions.length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (attempts[q.id]?.status === 'correct' ? 1 : 0),
    0
  );
  const wrongCount = questions.reduce(
    (acc, q) => acc + (attempts[q.id]?.status === 'wrong' ? 1 : 0),
    0
  );
  const timeoutCount = questions.reduce(
    (acc, q) =>
      acc + (!attempts[q.id] || attempts[q.id]?.status === 'timeout' ? 1 : 0),
    0
  );

  const totalScore = correctCount * POINTS_PER_CORRECT;
  const skipInitialScoreAnim =
    !shouldAnimateScore || isReducedMotionPreferred();

  const [displayScore, setDisplayScore] = useState(
    skipInitialScoreAnim ? totalScore : 0
  );

  const summary = getFeedbackSummary(totalScore, totalCount);
  const ringRadius = 54;
  const scorePercent = Math.round(
    gsap.utils.clamp(0, 100, (totalScore / (totalCount || 1)) * 100)
  );

  // 1) Қорытынды ұпайды бір рет анимациялау + ScrollTrigger.batch арқылы карточкаларды экранға кіргенде көрсету
  const { contextSafe } = useGSAP(
    () => {
      const reduced = isReducedMotionPreferred();

      if (reduced) {
        setDisplayScore(totalScore);
        onScoreAnimated?.();
        if (ringCircleRef.current) {
          gsap.set(ringCircleRef.current, { drawSVG: `0% ${scorePercent}%` });
        }
        return undefined;
      }

      if (shouldAnimateScore && !hasAnimatedScoreLocalRef.current) {
        hasAnimatedScoreLocalRef.current = true;
        onScoreAnimated?.();

        const counterObj = { val: 0 };
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
        });

        tl.addLabel('start', 0)
          .from(
            '.results-hero',
            {
              y: 12,
              autoAlpha: 0,
              duration: 0.28,
              clearProps: 'transform,opacity,visibility',
            },
            'start'
          )
          .to(
            counterObj,
            {
              val: totalScore,
              duration: 0.65,
              ease: 'power2.out',
              snap: { val: 1 },
              onUpdate: () => {
                setDisplayScore(counterObj.val);
              },
              onComplete: () => {
                if (totalScore >= 5 && burstAnchorRef.current) {
                  cleanupBurstRef.current?.();
                  cleanupBurstRef.current = spawnPhysicsBurst(
                    burstAnchorRef.current,
                    18
                  );
                }
              },
            },
            'start+=0.05'
          );

        if (ringCircleRef.current) {
          tl.fromTo(
            ringCircleRef.current,
            { drawSVG: '0% 0%' },
            {
              drawSVG: `0% ${scorePercent}%`,
              duration: 0.72,
              ease: 'power3.out',
            },
            'start+=0.05'
          );
        }
      } else {
        setDisplayScore(totalScore);
        if (ringCircleRef.current) {
          gsap.set(ringCircleRef.current, { drawSVG: `0% ${scorePercent}%` });
        }
      }

      // Талдау карточкалары экранға кіргенде көрінсін (ScrollTrigger.batch)
      const cards = gsap.utils.toArray('.review-card', containerRef.current);
      gsap.set(cards, { autoAlpha: 0, y: 14 });

      batchTriggersRef.current = ScrollTrigger.batch(cards, {
        interval: 0.06,
        batchMax: 4,
        start: 'top 95%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.04,
            ease: 'power2.out',
            overwrite: true,
            clearProps: 'transform,opacity,visibility',
          });
        },
      });

      ScrollTrigger.refresh();

      return () => {
        batchTriggersRef.current.forEach((t) => t.kill());
        batchTriggersRef.current = [];
        cleanupBurstRef.current?.();
        cleanupBurstRef.current = null;
      };
    },
    { scope: containerRef }
  );

  // 2) Сүзгіні ауыстырғанда карточкалар бірден қолжетімді әрі толық көрінетін болады
  const handleFilterChange = contextSafe((nextFilter) => {
    if (nextFilter === statusFilter) return;

    batchTriggersRef.current.forEach((t) => t.kill());
    batchTriggersRef.current = [];

    if (containerRef.current) {
      const cards = gsap.utils.toArray('.review-card', containerRef.current);
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: 'transform,opacity,visibility' });
    }

    setStatusFilter(nextFilter);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  });

  const filterTabs = [
    { id: 'ALL', label: `Барлығы (${totalCount})` },
    { id: 'correct', label: `Дұрыс (${correctCount})` },
    { id: 'wrong', label: `Қате (${wrongCount})` },
    { id: 'timeout', label: `Уақыт бітті (${timeoutCount})` },
  ];

  const filteredQuestions = questions.filter((q) => {
    if (statusFilter === 'ALL') return true;
    return getResultBadge(attempts[q.id]).key === statusFilter;
  });

  return (
    <section
      ref={containerRef}
      className="screen screen--results"
      aria-labelledby="results-heading"
    >
      <div className="results-hero">
        <div className="results-hero__score-block">
          <div className="score-ring-wrap">
            <div
              ref={burstAnchorRef}
              className="particle-anchor particle-anchor--center"
              aria-hidden="true"
            />
            <svg
              className="score-ring"
              viewBox="0 0 128 128"
              aria-hidden="true"
            >
              <circle
                className="score-ring__track"
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                strokeWidth="10"
              />
              <circle
                ref={ringCircleRef}
                className="score-ring__progress"
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                stroke="url(#scoreRingGradient)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient
                  id="scoreRingGradient"
                  x1="0"
                  y1="0"
                  x2="128"
                  y2="128"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#4F46E5" />
                  <stop offset="0.55" stopColor="#0EA5E9" />
                  <stop offset="1" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="score-ring__center">
              <span className="score-ring__value">
                {displayScore}/{totalCount}
              </span>
              <span className="score-ring__label">Жалпы ұпай</span>
            </div>
          </div>

          <div className="results-hero__text">
            <div className="results-hero__eyebrow">
              <TrophyIcon className="icon icon--sm" />
              <span>Қорытынды нәтиже</span>
            </div>
            <h2 id="results-heading" className="results-hero__title">
              {summary.heading} — {totalScore}/{totalCount}
            </h2>
            <p className="results-hero__subtitle">{summary.subtitle}</p>

            <div className="results-stats-row">
              <div className="results-stat results-stat--correct">
                <CheckCircleIcon className="icon icon--sm" />
                <span>
                  Дұрыс: <strong>{correctCount}</strong>
                </span>
              </div>
              <div className="results-stat results-stat--wrong">
                <CrossCircleIcon className="icon icon--sm" />
                <span>
                  Қате: <strong>{wrongCount}</strong>
                </span>
              </div>
              <div className="results-stat results-stat--timeout">
                <ClockIcon className="icon icon--sm" />
                <span>
                  Уақыт бітті: <strong>{timeoutCount}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="results-hero__actions">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={onRestart}
          >
            <RefreshIcon className="icon" />
            <span>Қайта бастау</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onBackToGrid}
          >
            <GridIcon className="icon" />
            <span>Ұяшықтарға оралу</span>
          </button>
        </div>
      </div>

      <div className="review-section">
        <div className="review-section__header">
          <h3 className="review-section__heading">
            Сұрақтар бойынша толық талдау
          </h3>

          <div
            className="results-filter-bar"
            role="toolbar"
            aria-label="Нәтижелерді мәртебе бойынша сүзу"
          >
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`filter-chip ${active ? 'filter-chip--active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="review-empty">
            Бұл санатта сұрақтар жоқ. «Барлығы» сүзгісін таңдаңыз.
          </div>
        ) : (
          <div className="review-list">
            {filteredQuestions.map((q) => {
              const attempt = attempts[q.id];
              const badge = getResultBadge(attempt);
              const subjectTheme = getSubjectTheme(q.subject);

              const hasStudentChoice = Boolean(attempt?.selectedOption);
              const studentAnswerText = hasStudentChoice
                ? `${attempt.selectedOption}) ${q.options[attempt.selectedOption]}`
                : 'Жауап берілмеді (Уақыт бітті)';
              const correctAnswerText = `${q.correctAnswer}) ${q.options[q.correctAnswer]}`;

              return (
                <article
                  key={q.id}
                  className={`review-card review-card--${badge.key}`}
                >
                  <div className="review-card__top">
                    <div className="review-card__meta">
                      <span className="question-number-badge">№{q.id}</span>
                      <span
                        className="subject-pill"
                        style={{
                          backgroundColor: subjectTheme.badgeBg,
                          color: subjectTheme.badgeText,
                          borderColor: subjectTheme.badgeBorder,
                        }}
                      >
                        <SubjectEmblem
                          subject={q.subject}
                          className="subject-emblem subject-emblem--xs"
                        />
                        <span>{q.subject}</span>
                      </span>
                    </div>

                    <div className="review-card__status-group">
                      <span className="review-card__points">
                        {badge.pointsText}
                      </span>
                      <span className={`cell-status cell-status--${badge.key}`}>
                        <AnimatedStatusIcon
                          status={badge.key}
                          animate={false}
                          className="icon icon--sm"
                        />
                        <span>{badge.label}</span>
                      </span>
                    </div>
                  </div>

                  <p className="review-card__question">
                    <FormattedText text={q.question} />
                  </p>

                  <div className="review-answers">
                    <div
                      className={`review-answer-box review-answer-box--student-${badge.key}`}
                    >
                      <span className="review-answer-box__label">
                        Оқушының жауабы
                      </span>
                      <strong className="review-answer-box__value">
                        <FormattedText text={studentAnswerText} />
                      </strong>
                    </div>

                    <div className="review-answer-box review-answer-box--correct">
                      <span className="review-answer-box__label">
                        Дұрыс жауап
                      </span>
                      <strong className="review-answer-box__value">
                        <FormattedText text={correctAnswerText} />
                      </strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="review-footer">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={onRestart}
          >
            <RefreshIcon className="icon" />
            <span>Қайта бастау</span>
          </button>

          <button
            type="button"
            className="btn btn--ghost btn--lg"
            onClick={smoothScrollToTop}
          >
            <span>Жоғарыға оралу ↑</span>
          </button>
        </div>
      </div>
    </section>
  );
}
