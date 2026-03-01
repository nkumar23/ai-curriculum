export const domainColors: Record<number, string> = {
  1: 'var(--accent-cyan)',
  2: 'var(--accent-green)',
  3: 'var(--accent-magenta)',
  4: 'var(--accent-amber)',
  5: 'var(--accent-violet)',
  6: '#ff6666',
  7: '#66ccff',
  8: '#cc88ff',
};

export const domainColorClasses: Record<number, { text: string; bg: string; border: string; glow: string }> = {
  1: { text: 'text-accent-cyan', bg: 'bg-accent-cyan', border: 'border-accent-cyan', glow: 'shadow-[0_0_20px_rgba(0,240,255,0.3)]' },
  2: { text: 'text-accent-green', bg: 'bg-accent-green', border: 'border-accent-green', glow: 'shadow-[0_0_20px_rgba(0,255,136,0.3)]' },
  3: { text: 'text-accent-magenta', bg: 'bg-accent-magenta', border: 'border-accent-magenta', glow: 'shadow-[0_0_20px_rgba(255,0,170,0.3)]' },
  4: { text: 'text-accent-amber', bg: 'bg-accent-amber', border: 'border-accent-amber', glow: 'shadow-[0_0_20px_rgba(255,170,0,0.3)]' },
  5: { text: 'text-accent-violet', bg: 'bg-accent-violet', border: 'border-accent-violet', glow: 'shadow-[0_0_20px_rgba(170,102,255,0.3)]' },
  6: { text: 'text-[#ff6666]', bg: 'bg-[#ff6666]', border: 'border-[#ff6666]', glow: 'shadow-[0_0_20px_rgba(255,102,102,0.3)]' },
  7: { text: 'text-[#66ccff]', bg: 'bg-[#66ccff]', border: 'border-[#66ccff]', glow: 'shadow-[0_0_20px_rgba(102,204,255,0.3)]' },
  8: { text: 'text-[#cc88ff]', bg: 'bg-[#cc88ff]', border: 'border-[#cc88ff]', glow: 'shadow-[0_0_20px_rgba(204,136,255,0.3)]' },
};
