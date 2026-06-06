/**
 * Loader concéntrico: dos anillos que giran. Adaptado de 21st.dev
 * (mvp_Subha/loader) al sistema de tokens. Pensado sobre fondo azul de marca,
 * con anillos en azul claro (acento) y blanco para que resalten.
 */
export function ConcentricLoader() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      <div className="flex h-16 w-16 animate-spin items-center justify-center rounded-full border-4 border-transparent border-t-[var(--color-accent-400)] motion-reduce:animate-none">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-transparent border-t-[var(--text-inverse)] motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export default ConcentricLoader;
