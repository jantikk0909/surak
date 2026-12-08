# СҰРАҚ 10–11 — Интерактивті білім викторинасы

10–11 сынып оқушыларына арналған 10 ұяшықты интерактивті quiz-сайт (React + Vite + GSAP).

## Іске қосу

```bash
npm install
npm run dev
```

Өндірістік жинақтау (production build):

```bash
npm run build
npm run preview
```

## Баптаулар және деректер

- **Сұрақтар базасы:** `src/data/questions.json` (`id`, `subject`, `question`, `options`, `correctAnswer` өрістері).
- **Уақыт баптауы:** `src/config/quizConfig.js` файлындағы `QUESTION_TIME_SECONDS = 20` тұрақтысы арқылы бір жерден өзгертіледі.
