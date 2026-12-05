// Functional icons. Sizes 12 (12 px text), 14 (13 px text), 16 (alerts, nav); stroke 1.25 / 1.5 px, not scaled.
// Each icon carries meaning, never decoration: state, constraint, actor or consequence.
type Name = 'clock' | 'lock' | 'check' | 'x' | 'send' | 'pencil' | 'spark' | 'shield' | 'chevron' | 'eyeOff' | 'user' | 'mail' | 'hourglass' | 'undo' | 'alert' | 'inbox' | 'dots' | 'doc' | 'bed' | 'flag' | 'side';

const P: Record<Name, string> = {
  clock: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 4.5V8l2.5 1.5',
  lock: 'M4 7.5h8a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1ZM5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2',
  check: 'M3 8.5 6.5 12 13 4.5',
  x: 'M4 4l8 8M12 4l-8 8',
  send: 'M14 2 7 9M14 2l-4.5 12L7 9 2 6.5 14 2Z',
  pencil: 'M10.5 2.5l3 3L6 13H3v-3l7.5-7.5Z',
  spark: 'M8 1.5c.5 3.6 1.4 4.5 5 5-3.6.5-4.5 1.4-5 5-.5-3.6-1.4-4.5-5-5 3.6-.5 4.5-1.4 5-5ZM13 11.5c.2 1.2.5 1.5 1.5 1.5-1 .2-1.3.5-1.5 1.5-.2-1-.5-1.3-1.5-1.5 1-.2 1.3-.5 1.5-1.5Z',
  shield: 'M8 1.5 13.5 3.5v4c0 3.2-2.3 5.8-5.5 7-3.2-1.2-5.5-3.8-5.5-7v-4L8 1.5Z',
  chevron: 'M6 3.5 10.5 8 6 12.5',
  eyeOff: 'M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M4.2 4.3C2.9 5.2 2 6.5 1.5 8c1 2.9 3.6 5 6.5 5 1.3 0 2.5-.4 3.5-1M7 3.1c.3 0 .7-.1 1-.1 2.9 0 5.5 2.1 6.5 5-.3.9-.8 1.7-1.4 2.4',
  user: 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 14.5c.6-2.6 2.9-4.5 5.5-4.5s4.9 1.9 5.5 4.5',
  mail: 'M2 3.5h12v9H2zM2 4l6 5 6-5',
  hourglass: 'M4 1.5h8M4 14.5h8M4.5 1.5c0 3 3.5 4 3.5 6.5S4.5 11.5 4.5 14.5M11.5 1.5c0 3-3.5 4-3.5 6.5s3.5 3.5 3.5 6.5',
  undo: 'M5 3.5 2 6.5l3 3M2 6.5h7.5a4 4 0 0 1 0 8H7',
  alert: 'M8 1.5l6.5 12h-13L8 1.5ZM8 6v3.5M8 11.5v.5',
  inbox: 'M2 9.5 4 3h8l2 6.5V13H2V9.5ZM2 9.5h3.5l1 1.5h3l1-1.5H14',
  dots: 'M4 8h.01M8 8h.01M12 8h.01',
  doc: 'M4 1.5h5.5L12.5 4.5v10h-8.5zM9.5 1.5v3h3M6 8h4.5M6 10.5h4.5',
  bed: 'M1.5 4v9M1.5 10.5h13V13M1.5 8h13v2.5M4.5 8V6.5h3.5V8',
  flag: 'M3.5 14.5v-12M3.5 2.5h9l-2 3 2 3h-9',
  side: 'M2 2.5h12v11H2zM6 2.5v11',
};

export function Icon({ name, size = 16, className, label }: { name: Name; size?: number; className?: string; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={size <= 12 ? 1.25 : 1.5}
      strokeLinecap="round" strokeLinejoin="round" className={className} role={label ? 'img' : undefined}
      aria-label={label} aria-hidden={label ? undefined : true} style={{ flex: 'none' }}>
      {/* Stroke in screen pixels, not scaled with the icon: 12 and 14/16 px icons share one line weight. */}
      <path d={P[name]} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
