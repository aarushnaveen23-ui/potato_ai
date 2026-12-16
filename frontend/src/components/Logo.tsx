/** Potato AI mascot mark — a little friendly potato with a sprout. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg className="potato-logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 10c-5-2-9 1-12 4-7 0-13 7-14 15-2 10 2 21 10 25 8 5 24 5 33 0 9-5 12-17 8-28-3-9-10-14-18-13-2-2-4-3-7-3Z" fill="#E8A34B" stroke="#A85E26" strokeWidth="2.2" />
      <path d="M29 11c-1-5 2-8 6-9 1 4-1 7-6 9Z" fill="#5F985A" stroke="#397346" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M33 10c2-5 7-6 11-4-2 4-6 6-11 4Z" fill="#84B96A" stroke="#4E874C" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="23" cy="29" rx="2.4" ry="3.1" fill="#49301D" />
      <ellipse cx="41" cy="29" rx="2.4" ry="3.1" fill="#49301D" />
      <path d="M27 38c3 4 8 4 11 0" fill="none" stroke="#71401F" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="16" cy="36" rx="3.2" ry="2" fill="#E98770" opacity=".7" />
      <ellipse cx="48" cy="36" rx="3.2" ry="2" fill="#E98770" opacity=".7" />
      <circle cx="14" cy="20" r="1.4" fill="#F8D18A" />
      <circle cx="49" cy="47" r="1.4" fill="#F8D18A" />
      <circle cx="13" cy="44" r="1" fill="#F8D18A" />
    </svg>
  );
}
