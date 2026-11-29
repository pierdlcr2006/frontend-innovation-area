import { useEffect, useRef } from 'react';

// Título + subtítulo con efecto máquina de escribir. Optimizado para NO causar
// lag: actualiza el DOM por refs (sin setState → sin reconciliación por carácter)
// y el cursor parpadea con `step-end`. El caret se queda fijo al final del TÍTULO
// (después del "?") parpadeando, incluso mientras se escribe el subtítulo.
const TITLE = { pre: '¿Qué vas a ', mid: 'analizar', post: ' hoy?' };
const TITLE_FULL = TITLE.pre + TITLE.mid + TITLE.post;
const TITLE_FULL_LENGTH = TITLE_FULL.length;
const PRE_LEN = TITLE.pre.length;
const MID_LEN = TITLE.mid.length;
const SUBTITLE = 'Analiza los formatos y ahorra tiempo de una forma eficiente.';

function delayFor(char: string): number {
  let delay = 32 + Math.random() * 26; // 32–58ms por carácter (rápido)
  if (char === ' ') delay += 30;
  if (',.?!¿¡'.includes(char)) delay += 90;
  return delay;
}

export function TypewriterHeroTitle() {
  const preRef = useRef<HTMLSpanElement>(null);
  const midRef = useRef<HTMLSpanElement>(null);
  const postRef = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLSpanElement>(null);
  const titleCaretRef = useRef<HTMLSpanElement>(null);
  const subCaretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const renderTitle = (n: number) => {
      if (preRef.current) preRef.current.textContent = TITLE.pre.slice(0, Math.min(n, PRE_LEN));
      if (midRef.current) midRef.current.textContent = n > PRE_LEN ? TITLE.mid.slice(0, Math.min(n - PRE_LEN, MID_LEN)) : '';
      if (postRef.current) postRef.current.textContent = n > PRE_LEN + MID_LEN ? TITLE.post.slice(0, n - PRE_LEN - MID_LEN) : '';
    };
    const renderSub = (m: number) => {
      if (subRef.current) subRef.current.textContent = SUBTITLE.slice(0, m);
    };
    // Mueve el caret del título al subtítulo.
    const moveCaretToSubtitle = () => {
      if (titleCaretRef.current) titleCaretRef.current.style.display = 'none';
      if (subCaretRef.current) subCaretRef.current.style.display = 'inline-block';
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      renderTitle(TITLE_FULL_LENGTH);
      renderSub(SUBTITLE.length);
      moveCaretToSubtitle();
      return undefined;
    }

    renderTitle(0);
    renderSub(0);
    let timer: number;

    let j = 0;
    const typeSub = () => {
      j += 1;
      renderSub(j);
      if (j >= SUBTITLE.length) return; // fin; el caret queda fijo al final del subtítulo
      timer = window.setTimeout(typeSub, delayFor(SUBTITLE[j - 1]));
    };

    let i = 0;
    const typeTitle = () => {
      i += 1;
      renderTitle(i);
      if (i >= TITLE_FULL_LENGTH) {
        moveCaretToSubtitle(); // el caret pasa a la segunda línea
        timer = window.setTimeout(typeSub, 400); // breve pausa y arranca el subtítulo
        return;
      }
      timer = window.setTimeout(typeTitle, delayFor(TITLE_FULL[i - 1]));
    };

    timer = window.setTimeout(typeTitle, 150); // pausa inicial breve
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <h1
        className="min-h-[1.2em] text-center text-4xl font-extrabold leading-tight tracking-[var(--tracking-tight)] text-[var(--text-primary)] md:text-5xl lg:text-6xl max-w-[800px]"
        style={{ contain: 'paint' }}
      >
        <span ref={preRef} />
        <span ref={midRef} className="bg-gradient-to-r from-[var(--color-brand-500)] to-[var(--color-brand-600)] bg-clip-text italic text-transparent" />
        <span ref={postRef} />
        {/* Caret mientras se escribe el título; luego se oculta */}
        <span
          ref={titleCaretRef}
          aria-hidden="true"
          className="cdi-caret ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] bg-[var(--color-brand-500)] align-middle"
        />
      </h1>

      <p
        className="mt-[var(--space-3)] min-h-[1.5em] max-w-[540px] text-center text-sm font-semibold leading-relaxed text-[var(--text-secondary)] md:text-base"
        style={{ contain: 'paint' }}
      >
        <span ref={subRef} />
        {/* Caret final: aparece al pasar al subtítulo y queda fijo parpadeando */}
        <span
          ref={subCaretRef}
          aria-hidden="true"
          style={{ display: 'none' }}
          className="cdi-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] bg-[var(--color-brand-500)] align-middle"
        />
      </p>

      <style>{`
        @keyframes cdi-caret-blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
        .cdi-caret { animation: cdi-caret-blink 1s step-end infinite; }
        @media (prefers-reduced-motion: reduce) { .cdi-caret { animation: none; } }
      `}</style>
    </>
  );
}
