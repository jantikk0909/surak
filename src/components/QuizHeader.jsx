import React, { useRef } from 'react';
import {
  gsap,
  useGSAP,
  QUIZ_SPRING_EASE,
  isReducedMotionPreferred,
} from '../lib/gsapSetup';

export default function QuizHeader({
  questions = [],
  attempts = {},
  completedCount,
  totalCount,
}) {
  const headerRef = useRef(null);
  const progressFillRef = useRef(null);
  const countBadgeRef = useRef(null);

  const ratio =
    totalCount > 0 ? gsap.utils.clamp(0, 1, completedCount / totalCount) : 0;

  useGSAP(
    () => {
      const reduced = isReducedMotionPreferred();
      if (progressFillRef.current) {
        gsap.to(progressFillRef.current, {
          scaleX: ratio,
          duration: reduced ? 0 : 0.38,
          ease: QUIZ_SPRING_EASE,
          overwrite: 'auto',
        });
      }

      if (!reduced && completedCount > 0 && countBadgeRef.current) {
        gsap.fromTo(
          countBadgeRef.current,
          { scale: 1.07, y: -1 },
          {
            scale: 1,
            y: 0,
            duration: 0.28,
            ease: 'back.out(2.4)',
            overwrite: 'auto',
          }
        );
      }
    },
    { dependencies: [completedCount, ratio], scope: headerRef }
  );

  return (
    <header ref={headerRef} className="quiz-header">
      <div className="quiz-header__inner">
        <div className="quiz-brand">
          <div className="quiz-brand__mark" aria-hidden="true">
            <span>10·11</span>
          </div>
          <div className="quiz-brand__text">
            <span className="quiz-brand__eyebrow">
              Интерактивті білім аренасы
            </span>
            <h1 className="quiz-brand__title">Сұрақ ұяшықтары</h1>
          </div>
        </div>

        <div className="quiz-progress-box" aria-live="polite">
          <div className="quiz-progress-top">
            <div ref={countBadgeRef} className="quiz-progress-pill">
              <span
                className={`quiz-progress-pill__dot ${
                  completedCount === totalCount && totalCount > 0
                    ? 'quiz-progress-pill__dot--done'
                    : ''
                }`}
                aria-hidden="true"
              />
              <span className="quiz-progress-pill__text">
                <strong>
                  {completedCount}/{totalCount}
                </strong>{' '}
                орындалды
              </span>
            </div>
          </div>

          <div
            className="quiz-progress-track"
            role="progressbar"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-label="Орындалған сұрақтар барысы"
          >
            <div ref={progressFillRef} className="quiz-progress-fill" />
          </div>

          {questions.length > 0 && (
            <div className="quiz-mini-segments" aria-hidden="true">
              {questions.map((q) => {
                const status = attempts[q.id]?.status || 'idle';
                return (
                  <span
                    key={q.id}
                    className={`quiz-mini-seg quiz-mini-seg--${status}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
