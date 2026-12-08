import React, { useCallback, useMemo, useRef, useState } from 'react';
import questionsData from './data/questions.json';
import { QUESTION_TIME_SECONDS } from './config/quizConfig';
import { smoothScrollToTop } from './lib/gsapSetup';
import { AmbientBackdrop } from './components/SubjectVisuals';
import QuizHeader from './components/QuizHeader';
import CellsGridScreen from './components/CellsGridScreen';
import QuestionScreen from './components/QuestionScreen';
import ResultsScreen from './components/ResultsScreen';

export default function App() {
  const [view, setView] = useState('grid'); // 'grid' | 'question' | 'results'
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [attempts, setAttempts] = useState({});
  const [lastAnsweredId, setLastAnsweredId] = useState(null);
  const [sessionId, setSessionId] = useState(1);

  // Сессия ішінде басты тордың бастапқы кіріс анимациясы мен қорытынды ұпай анимациясын бір рет қана ойнату үшін
  const gridIntroPlayedRef = useRef(false);
  const scoreAnimatedRef = useRef(false);

  const questions = questionsData;
  const totalCount = questions.length;
  const completedCount = Object.keys(attempts).length;

  const activeQuestion = useMemo(
    () => questions.find((q) => q.id === activeQuestionId) || null,
    [questions, activeQuestionId]
  );

  // Ағымдағы сұрақтан кейінгі алғашқы бос (орындалмаған) ұяшықты табу
  const nextQuestionId = useMemo(() => {
    if (!activeQuestion) return null;
    const currentIndex = questions.findIndex((q) => q.id === activeQuestion.id);
    if (currentIndex === -1) return null;

    for (let offset = 1; offset < questions.length; offset += 1) {
      const candidate = questions[(currentIndex + offset) % questions.length];
      if (!attempts[candidate.id]) {
        return candidate.id;
      }
    }
    return null;
  }, [questions, activeQuestion, attempts]);

  const handleMarkGridIntroPlayed = useCallback(() => {
    gridIntroPlayedRef.current = true;
  }, []);

  const handleConsumeLastAnswered = useCallback(() => {
    setLastAnsweredId(null);
  }, []);

  const handleMarkScoreAnimated = useCallback(() => {
    scoreAnimatedRef.current = true;
  }, []);

  const handleSelectQuestion = useCallback((questionId) => {
    setLastAnsweredId(null);
    setActiveQuestionId(questionId);
    setView('question');
    smoothScrollToTop();
  }, []);

  const handleResolveQuestion = useCallback((questionId, result) => {
    setAttempts((prev) => {
      if (prev[questionId]) return prev;
      return {
        ...prev,
        [questionId]: result,
      };
    });
    setLastAnsweredId(questionId);
  }, []);

  const handleBackToGrid = useCallback(() => {
    setView('grid');
    setActiveQuestionId(null);
    smoothScrollToTop();
  }, []);

  const handleViewResults = useCallback(() => {
    setLastAnsweredId(null);
    setView('results');
    setActiveQuestionId(null);
    smoothScrollToTop();
  }, []);

  const handleRestart = useCallback(() => {
    gridIntroPlayedRef.current = false;
    scoreAnimatedRef.current = false;
    setAttempts({});
    setActiveQuestionId(null);
    setLastAnsweredId(null);
    setSessionId((prev) => prev + 1);
    setView('grid');
    smoothScrollToTop();
  }, []);

  return (
    <div className="quiz-app">
      <AmbientBackdrop />

      <QuizHeader
        questions={questions}
        attempts={attempts}
        completedCount={completedCount}
        totalCount={totalCount}
      />

      <main className="quiz-main">
        {view === 'grid' && (
          <CellsGridScreen
            key={`grid-${sessionId}`}
            questions={questions}
            attempts={attempts}
            shouldPlayInitialIntro={!gridIntroPlayedRef.current}
            onIntroPlayed={handleMarkGridIntroPlayed}
            lastAnsweredId={lastAnsweredId}
            onLastAnsweredAnimated={handleConsumeLastAnswered}
            onSelectQuestion={handleSelectQuestion}
            onViewResults={handleViewResults}
            onRestart={handleRestart}
          />
        )}

        {view === 'question' && activeQuestion && (
          <QuestionScreen
            key={`question-${sessionId}-${activeQuestion.id}`}
            question={activeQuestion}
            existingAttempt={attempts[activeQuestion.id]}
            timeLimitSeconds={QUESTION_TIME_SECONDS}
            totalQuestions={totalCount}
            completedCount={completedCount}
            nextQuestionId={nextQuestionId}
            onResolveQuestion={handleResolveQuestion}
            onNextQuestion={
              nextQuestionId ? () => handleSelectQuestion(nextQuestionId) : null
            }
            onBackToGrid={handleBackToGrid}
            onViewResults={handleViewResults}
          />
        )}

        {view === 'results' && (
          <ResultsScreen
            key={`results-${sessionId}`}
            questions={questions}
            attempts={attempts}
            shouldAnimateScore={!scoreAnimatedRef.current}
            onScoreAnimated={handleMarkScoreAnimated}
            onRestart={handleRestart}
            onBackToGrid={handleBackToGrid}
          />
        )}
      </main>
    </div>
  );
}
