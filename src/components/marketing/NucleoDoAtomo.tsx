// Núcleo do átomo: esfera que respira (como inspirar e expirar), com o clarão crescendo junto.
// As animações ficam em globals.css; com menos movimento, fica parado.

export function NucleoDoAtomo() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[22cqw] w-[22cqw] -translate-x-1/2 -translate-y-1/2">
      <span className="atomo-respira absolute inset-0">
        <span className="atomo-clarao absolute -inset-[35%] rounded-full opacity-80" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 70%, transparent) 30%, transparent 70%)" }} />
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle at 32% 26%, color-mix(in srgb, var(--accent) 40%, white), var(--accent) 46%, color-mix(in srgb, var(--accent) 35%, black))",
            boxShadow: "0 0 5cqw var(--accent), inset -1.5cqw -2cqw 4cqw rgba(0,0,0,0.35), inset 0.6cqw 0.8cqw 2cqw rgba(255,255,255,0.3)",
          }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[7cqw] font-bold text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}>
          O<sub className="text-[0.6em]">2</sub>
        </span>
      </span>
    </span>
  );
}
