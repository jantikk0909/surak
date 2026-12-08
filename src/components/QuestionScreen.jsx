import React, { useEffect, useRef, useState } from 'react';
import {
  gsap,
  useGSAP,
  QUIZ_TIMINGS,
  getTimerInterpolatedColor,
  isReducedMotionPreferred,
} from '../lib/gsapSetup';
import {
  OPTION_KEYS,
  QUESTION_TIME_SECONDS,
  TIMER_DANGER_SECONDS,
  formatTimer,
  getSubjectTheme,
} from '../config/quizConfig';
import {
  SubjectEmblem,
  AnimatedStatusIcon,
  spawnPhysicsBurst,
} from './SubjectVisuals';
import FormattedText from './FormattedText';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  TrophyIcon,
} from './Icons';

const TIMER_RING_RADIUS = 17;
const TIMER_RING_CIRCUMFERENCE = 2 * Math.PI * TIMER_RING_RADIUS;

export default function QuestionScreen({
  question,
  existingAttempt,
  timeLimitSeconds = QUESTION_TIME_SECONDS,
  totalQuestions,
  completedCount,
  nextQuestionId,
  onResolveQuestion,
  onNextQuestion,
  onBackToGrid,
  onViewResults,
}) {
  const containerRef = useRef(null);
  const timerBoxRef = useRef(null);
  const timerRingRef = useRef(null);
  const timerFillRef = useRef(null);
  const feedbackRef = useRef(null);
  const burstAnchorRef = useRef(null);
  const cleanupBurstRef = useRef(null);

  const resolvedRef = useRef(Boolean(existingAttempt));
  const quickBarToRef = useRef(null);
  const quickRingToRef = useRef(null);
  const lastPulsedSecondRef = useRef(null);
  const onResolveRef = useRef(onResolveQuestion);
  const animateResolutionRef = useRef(null);

  onResolveRef.current = onResolveQuestion;

  const [attempt, setAttempt] = useState(existingAttempt || null);
  const [secondsLeft, setSecondsLeft] = useState(
    existingAttempt ? existingAttempt.remainingSeconds ?? 0 : timeLimitSeconds
  );

  const isResolved = Boolean(attempt);
  const isDanger = secondsLeft <= TIMER_DANGER_SECONDS;
  const subjectTheme = getSubjectTheme(question.subject);
  const allCompleted = completedCount >= totalQuestions;

  // 1) Сұрақ пен жауап нұсқаларының жылдам кірісі + quickTo инициализациясы
  const { contextSafe } = useGSAP(
    () => {
      const initialRatio = existingAttempt
        ? gsap.utils.clamp(
            0,
            1,
            (existingAttempt.remainingSeconds ?? 0) / timeLimitSeconds
          )
        : 1;
      const initialOffset = TIMER_RING_CIRCUMFERENCE * (1 - initialRatio);
      const reduced = isReducedMotionPreferred();

      if (timerFillRef.current) {
        gsap.set(timerFillRef.current, {
          scaleX: initialRatio,
          backgroundColor: getTimerInterpolatedColor(
            initialRatio,
            secondsLeft <= TIMER_DANGER_SECONDS
          ),
        });
        quickBarToRef.current = reduced
          ? (val) =>
              timerFillRef.current &&
              gsap.set(timerFillRef.current, { scaleX: val })
          : gsap.quickTo(timerFillRef.current, 'scaleX', {
              duration: 0.1,
              ease: 'none',
            });
      }

      if (timerRingRef.current) {
        gsap.set(timerRingRef.current, { strokeDashoffset: initialOffset });
        quickRingToRef.current = reduced
          ? (val) =>
              timerRingRef.current &&
              gsap.set(timerRingRef.current, { strokeDashoffset: val })
          : gsap.quickTo(timerRingRef.current, 'strokeDashoffset', {
              duration: 0.1,
              ease: 'none',
            });
      }

      if (!reduced) {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out', duration: QUIZ_TIMINGS.fastEnter },
        });

        tl.addLabel('open', 0)
          .from(
            '.question-card',
            {
              y: 10,
              autoAlpha: 0,
              duration: 0.2,
              clearProps: 'transform,opacity,visibility',
            },
            'open'
          )
          .from(
            '.question-body__title',
            {
              y: 6,
              autoAlpha: 0,
              duration: 0.18,
              clearProps: 'transform,opacity,visibility',
            },
            'open+=0.02'
          )
          .from(
            '.option-btn',
            {
              y: 8,
              autoAlpha: 0,
              duration: 0.2,
              stagger: QUIZ_TIMINGS.optionStagger,
              clearProps: 'transform,opacity,visibility',
              overwrite: 'auto',
            },
            'open+=0.04'
          );
      }

      return () => {
        cleanupBurstRef.current?.();
        cleanupBurstRef.current = null;
      };
    },
    { scope: containerRef, dependencies: [question.id] }
  );

  // 2) Үш жағдайға арналған қысқа әрі бір-бірінен анық ажыратылатын кері байланыс
  const animateResolution = contextSafe((resolution) => {
    if (isReducedMotionPreferred() || !containerRef.current) return;

    // Кіріс анимациясы аяқталмай жатып басылса да барлық батырма толық көрініп тұруы тиіс
    gsap.set('.option-btn', { clearProps: 'transform,opacity,visibility' });

    const correctBtn = containerRef.current.querySelector(
      `[data-option-key="${question.correctAnswer}"]`
    );

    if (resolution.status === 'correct') {
      // ДҰРЫС ЖАУАП: серіппелі жоғары көтерілу + қысқа мерекелік импульс
      if (correctBtn) {
        gsap.fromTo(
          correctBtn,
          { scale: 0.96, y: 3 },
          {
            scale: 1,
            y: 0,
            duration: QUIZ_TIMINGS.feedback,
            ease: 'back.out(2.6)',
            clearProps: 'transform',
            overwrite: 'auto',
          }
        );
      }
      if (burstAnchorRef.current) {
        cleanupBurstRef.current?.();
        cleanupBurstRef.current = spawnPhysicsBurst(burstAnchorRef.current, 14);
      }
    } else if (resolution.status === 'wrong') {
      // ҚАТЕ ЖАУАП: қате батырманың көлденең сілкінуі + дұрыс жауаптың айқындалуы
      const wrongBtn = containerRef.current.querySelector(
        `[data-option-key="${resolution.selectedOption}"]`
      );
      const tl = gsap.timeline();
      if (wrongBtn) {
        tl.fromTo(
          wrongBtn,
          { x: 0 },
          {
            x: 9,
            duration: 0.3,
            ease: 'wrongWiggle',
            clearProps: 'transform',
          },
          0
        );
      }
      if (correctBtn) {
        tl.fromTo(
          correctBtn,
          { scale: 0.97 },
          {
            scale: 1,
            duration: 0.28,
            ease: 'back.out(2.2)',
            clearProps: 'transform',
          },
          0.05
        );
      }
    } else if (resolution.status === 'timeout') {
      // УАҚЫТ БІТТІ: секундомердің қоңыраулы серпілісі + дұрыс нұсқаның шығуы
      const tl = gsap.timeline();
      if (timerBoxRef.current) {
        tl.to(timerBoxRef.current, {
          scale: 1.11,
          rotation: -3,
          duration: 0.09,
          ease: 'power2.out',
        })
          .to(timerBoxRef.current, {
            scale: 1.07,
            rotation: 3,
            duration: 0.1,
            ease: 'power1.inOut',
          })
          .to(timerBoxRef.current, {
            scale: 1,
            rotation: 0,
            duration: 0.13,
            ease: 'power2.out',
            clearProps: 'transform',
          });
      }
      if (correctBtn) {
        tl.fromTo(
          correctBtn,
          { scale: 0.98 },
          {
            scale: 1,
            duration: 0.26,
            ease: 'back.out(2)',
            clearProps: 'transform',
          },
          0.06
        );
      }
    }
  });

  animateResolutionRef.current = animateResolution;

  // Хабарлама баннерінің қысқа шығуы (мәртебеге қарай бағыты ерекшеленеді)
  useGSAP(
    () => {
      if (
        !isResolved ||
        !attempt ||
        !feedbackRef.current ||
        isReducedMotionPreferred()
      ) {
        return;
      }

      const fromY = attempt.status === 'timeout' ? -8 : 8;
      gsap.fromTo(
        feedbackRef.current,
        { y: fromY, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
        }
      );
    },
    { dependencies: [isResolved, attempt?.status], scope: containerRef }
  );

  // Соңғы 5 секундтағы таймердің қысқа импульсі
  useGSAP(
    () => {
      if (
        isResolved ||
        secondsLeft > TIMER_DANGER_SECONDS ||
        secondsLeft <= 0 ||
        isReducedMotionPreferred()
      ) {
        return;
      }
      if (lastPulsedSecondRef.current === secondsLeft) return;
      lastPulsedSecondRef.current = secondsLeft;

      if (timerBoxRef.current) {
        gsap.fromTo(
          timerBoxRef.current,
          { scale: 1.07 },
          {
            scale: 1,
            duration: 0.24,
            ease: 'power2.out',
            overwrite: 'auto',
          }
        );
      }
    },
    { dependencies: [secondsLeft, isResolved], scope: containerRef }
  );

  // 20 секундтық секундомер (00:20 -> 00:00)
  useEffect(() => {
    if (resolvedRef.current) return undefined;

    const totalMs = timeLimitSeconds * 1000;
    const deadline = performance.now() + totalMs;

    const tick = () => {
      if (resolvedRef.current) return;

      const remainingMs = Math.max(0, deadline - performance.now());
      const nextSeconds = Math.ceil(remainingMs / 1000);
      const progressRatio = gsap.utils.clamp(
        0,
        1,
        totalMs > 0 ? remainingMs / totalMs : 0
      );
      const dangerNow = nextSeconds <= TIMER_DANGER_SECONDS;

      setSecondsLeft((prev) => (prev !== nextSeconds ? nextSeconds : prev));

      if (quickBarToRef.current) {
        quickBarToRef.current(progressRatio);
      }
      if (quickRingToRef.current) {
        quickRingToRef.current(TIMER_RING_CIRCUMFERENCE * (1 - progressRatio));
      }
      if (timerFillRef.current) {
        timerFillRef.current.style.backgroundColor = getTimerInterpolatedColor(
          progressRatio,
          dangerNow
        );
      }

      if (remainingMs <= 0) {
        resolvedRef.current = true;
        window.clearInterval(intervalId);
        const timeoutResult = {
          status: 'timeout',
          selectedOption: null,
          remainingSeconds: 0,
        };
        setSecondsLeft(0);
        setAttempt(timeoutResult);
        onResolveRef.current(question.id, timeoutResult);
        animateResolutionRef.current?.(timeoutResult);
      }
    };

    const intervalId = window.setInterval(tick, 70);
    return () => window.clearInterval(intervalId);
  }, [question.id, timeLimitSeconds]);

  const handleOptionClick = (optionKey) => {
    if (resolvedRef.current || isResolved) return;

    resolvedRef.current = true;
    const isCorrect = optionKey === question.correctAnswer;
    const result = {
      status: isCorrect ? 'correct' : 'wrong',
      selectedOption: optionKey,
      remainingSeconds: secondsLeft,
    };

    setAttempt(result);
    onResolveQuestion(question.id, result);
    animateResolution(result);
  };

  return (
    <section
      ref={containerRef}
      className="screen screen--question"
      aria-labelledby="active-question-title"
    >
      <article
        className="question-card"
        style={{ '--subject-accent': subjectTheme.accent }}
      >
        <div
          ref={burstAnchorRef}
          className="particle-anchor particle-anchor--center"
          aria-hidden="true"
        />

        <div className="question-card__header">
          <div className="question-meta">
            <span className="question-number-badge">№{question.id} сұрақ</span>
            <span
              className="subject-pill subject-pill--lg"
              style={{
                backgroundColor: subjectTheme.badgeBg,
                color: subjectTheme.badgeText,
                borderColor: subjectTheme.badgeBorder,
              }}
            >
              <span className="question-emblem">
                <SubjectEmblem
                  subject={question.subject}
                  className="subject-emblem subject-emblem--sm"
                />
              </span>
              <span>{question.subject}</span>
            </span>
          </div>

          <div
            ref={timerBoxRef}
            className={`timer-box ${isDanger ? 'timer-box--danger' : ''} ${
              isResolved ? 'timer-box--stopped' : ''
            }`}
            role="timer"
            aria-live="off"
            aria-label={`Қалған уақыт: ${formatTimer(secondsLeft)}`}
          >
            <div className="timer-dial" aria-hidden="true">
              <svg className="timer-dial__svg" viewBox="0 0 40 40">
                <circle
                  className="timer-dial__track"
                  cx="20"
                  cy="20"
                  r={TIMER_RING_RADIUS}
                  fill="none"
                  strokeWidth="3.2"
                />
                <circle
                  ref={timerRingRef}
                  className={`timer-dial__progress ${
                    isDanger ? 'timer-dial__progress--danger' : ''
                  }`}
                  cx="20"
                  cy="20"
                  r={TIMER_RING_RADIUS}
                  fill="none"
                  strokeWidth="3.2"
                  strokeDasharray={TIMER_RING_CIRCUMFERENCE}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                />
              </svg>
              <ClockIcon className="icon icon--xs timer-dial__icon" />
            </div>
            <span className="timer-box__digits">{formatTimer(secondsLeft)}</span>
          </div>
        </div>

        <div className="timer-track" aria-hidden="true">
          <div
            ref={timerFillRef}
            className={`timer-track__fill ${
              isDanger ? 'timer-track__fill--danger' : ''
            }`}
          />
        </div>

        <div className="question-body">
          <h2 id="active-question-title" className="question-body__title">
            <FormattedText text={question.question} />
          </h2>
        </div>

        <div
          className="options-grid"
          role="group"
          aria-label="Жауап нұсқалары"
        >
          {OPTION_KEYS.map((key) => {
            const optionText = question.options[key];
            const isCorrectOption = key === question.correctAnswer;
            const isSelectedOption = attempt?.selectedOption === key;

            let stateClass = 'option-btn--idle';
            let statusBadge = null;

            if (isResolved) {
              if (isCorrectOption) {
                stateClass = 'option-btn--correct';
                statusBadge = (
                  <span className="option-status-tag option-status-tag--correct">
                    <AnimatedStatusIcon
                      status="correct"
                      className="icon icon--sm"
                    />
                    <span>Дұрыс жауап</span>
                  </span>
                );
              } else if (isSelectedOption) {
                stateClass = 'option-btn--wrong';
                statusBadge = (
                  <span className="option-status-tag option-status-tag--wrong">
                    <AnimatedStatusIcon
                      status="wrong"
                      className="icon icon--sm"
                    />
                    <span>Қате жауап</span>
                  </span>
                );
              } else {
                stateClass = 'option-btn--dimmed';
              }
            }

            return (
              <button
                key={key}
                type="button"
                data-option-key={key}
                disabled={isResolved}
                onClick={() => handleOptionClick(key)}
                className={`option-btn ${stateClass}`}
              >
                <span className="option-btn__main">
                  <span className="option-btn__letter">{key}</span>
                  <span className="option-btn__text">
                    <FormattedText text={optionText} />
                  </span>
                </span>
                {statusBadge}
              </button>
            );
          })}
        </div>

        {isResolved && (
          <div
            ref={feedbackRef}
            role="status"
            aria-live="polite"
            className={`feedback-banner feedback-banner--${attempt.status}`}
          >
            <AnimatedStatusIcon
              status={attempt.status}
              className="icon feedback-banner__icon"
            />

            {attempt.status === 'correct' && (
              <div className="feedback-banner__body">
                <strong className="feedback-banner__title">
                  Дұрыс! +1 ұпай қосылды
                </strong>
                <span className="feedback-banner__text">
                  Тамаша! Сіз дұрыс нұсқаны ({question.correctAnswer}) таңдадыңыз.
                </span>
              </div>
            )}

            {attempt.status === 'wrong' && (
              <div className="feedback-banner__body">
                <strong className="feedback-banner__title">
                  Қате · 0 ұпай
                </strong>
                <span className="feedback-banner__text">
                  Сіздің таңдауыңыз: <strong>{attempt.selectedOption}</strong>.
                  Дұрыс жауап —{' '}
                  <strong>
                    {question.correctAnswer}) {question.options[question.correctAnswer]}
                  </strong>
                  .
                </span>
              </div>
            )}

            {attempt.status === 'timeout' && (
              <div className="feedback-banner__body">
                <strong className="feedback-banner__title">
                  Уақыт аяқталды
                </strong>
                <span className="feedback-banner__text">
                  0 ұпай · Дұрыс жауап —{' '}
                  <strong>
                    {question.correctAnswer}) {question.options[question.correctAnswer]}
                  </strong>
                  .
                </span>
              </div>
            )}
          </div>
        )}

        <div className="question-card__footer">
          <div className="question-footer-actions">
            <button
              type="button"
              disabled={!isResolved}
              className={`btn ${
                isResolved ? 'btn--secondary' : 'btn--disabled'
              } btn--lg`}
              onClick={onBackToGrid}
            >
              <ArrowLeftIcon className="icon" />
              <span>Ұяшықтарға оралу</span>
            </button>

            {nextQuestionId && onNextQuestion && (
              <button
                type="button"
                disabled={!isResolved}
                className={`btn ${
                  isResolved ? 'btn--primary' : 'btn--disabled'
                } btn--lg`}
                onClick={onNextQuestion}
                aria-label={`Келесі сұрақ — №${nextQuestionId} ұяшық`}
              >
                <span>Келесі сұрақ</span>
                <ArrowRightIcon className="icon" />
              </button>
            )}

            {isResolved && allCompleted && (
              <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={onViewResults}
              >
                <TrophyIcon className="icon" />
                <span>Нәтижені көру</span>
              </button>
            )}
          </div>

          {!isResolved && (
            <p className="question-footer-note">
              Жауап таңдалғаннан кейін немесе уақыт біткен соң келесі сұраққа не ұяшықтарға өте аласыз.
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
