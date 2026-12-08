import React from 'react';

/**
 * Код пен математикалық өрнектерді (range(...), SELECT COUNT(*)..., f(x) = ..., XOR, Aa × Aa)
 * сұрақ мәтіні мен жауаптарда әсем моноширинді чип ретінде ерекшелейді, JSON деректерін таза сақтайды.
 */
const TOKEN_REGEX =
  /(`[^`]+`|SELECT COUNT\(\*\) FROM Students|range\(\d+,\s*\d+,\s*\d+\)|f\(x\)\s*=\s*3x²\s*−\s*4x\s*\+\s*1|Aa\s*×\s*Aa|\bXOR\b)/g;

export default function FormattedText({ text }) {
  if (!text || typeof text !== 'string') return text;

  const parts = text.split(TOKEN_REGEX);
  if (parts.length === 1) return text;

  return parts.map((part, idx) => {
    if (!part) return null;
    const isBackticked = part.startsWith('`') && part.endsWith('`');
    const isMatchedToken =
      isBackticked ||
      part === 'SELECT COUNT(*) FROM Students' ||
      part.startsWith('range(') ||
      part.startsWith('f(x)') ||
      part.includes('Aa × Aa') ||
      part === 'XOR';

    if (isMatchedToken) {
      const clean = isBackticked ? part.slice(1, -1) : part;
      return (
        <code key={idx} className="inline-code-chip">
          {clean}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
