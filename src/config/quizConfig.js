/**
 * Викторинаның негізгі баптаулары.
 * Сұраққа берілетін уақытты өзгерту үшін QUESTION_TIME_SECONDS мәнін ауыстырыңыз.
 */
export const QUESTION_TIME_SECONDS = 20;

/** Соңғы неше секундта таймер қызыл түске ауысады */
export const TIMER_DANGER_SECONDS = 5;

/** Әр дұрыс жауапқа берілетін ұпай */
export const POINTS_PER_CORRECT = 1;

/** Жауап нұсқаларының реті */
export const OPTION_KEYS = ['A', 'B', 'C', 'D'];

/** Пәндерге арналған визуалды белгілер */
export const SUBJECT_THEMES = {
  Физика: {
    badgeBg: 'rgba(79, 70, 229, 0.1)',
    badgeText: '#4338ca',
    badgeBorder: 'rgba(79, 70, 229, 0.24)',
    accent: '#4f46e5',
  },
  Информатика: {
    badgeBg: 'rgba(2, 132, 199, 0.1)',
    badgeText: '#0369a1',
    badgeBorder: 'rgba(2, 132, 199, 0.24)',
    accent: '#0284c7',
  },
  Биология: {
    badgeBg: 'rgba(5, 150, 105, 0.1)',
    badgeText: '#047857',
    badgeBorder: 'rgba(5, 150, 105, 0.24)',
    accent: '#059669',
  },
  Математика: {
    badgeBg: 'rgba(217, 119, 6, 0.12)',
    badgeText: '#b45309',
    badgeBorder: 'rgba(217, 119, 6, 0.28)',
    accent: '#d97706',
  },
};

export function getSubjectTheme(subject) {
  return (
    SUBJECT_THEMES[subject] || {
      badgeBg: 'rgba(71, 85, 105, 0.1)',
      badgeText: '#334155',
      badgeBorder: 'rgba(71, 85, 105, 0.24)',
      accent: '#475569',
    }
  );
}

/** Секунд мәнін MM:SS форматына (мысалы, 00:20) түрлендіреді */
export function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}
