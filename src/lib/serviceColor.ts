// Parse hex or named color to rgba with opacity
export function colorToRgba(color: string, opacity: number): string {
  if (!color) return `rgba(100, 200, 150, ${opacity})`;
  const raw = color.trim().toLowerCase();
  if (raw.startsWith('#')) {
    const hex = raw.replace('#', '');
    let full = hex;
    if (hex.length === 3 || hex.length === 4) {
      // Expand shorthand: #abc -> #aabbcc
      full = hex.split('').map((c) => c + c).join('');
    }
    if (full.length >= 6) {
      const r = parseInt(full.substring(0, 2), 16);
      const g = parseInt(full.substring(2, 4), 16);
      const b = parseInt(full.substring(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
    }
  }
  // rgb()/rgba() — what cssColor returns for legacy class names such as "bg-purple-500"
  const rgb = raw.match(/^rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/);
  if (rgb) return `rgba(${Math.round(+rgb[1])}, ${Math.round(+rgb[2])}, ${Math.round(+rgb[3])}, ${opacity})`;
  if (raw.startsWith('hsl')) return `color-mix(in srgb, ${raw} ${Math.round(opacity * 100)}%, transparent)`;
  // For tailwind bg classes and common names
  if (raw.includes('blue')) return `rgba(59, 130, 246, ${opacity})`;
  if (raw.includes('green')) return `rgba(34, 197, 94, ${opacity})`;
  if (raw.includes('red') || raw.includes('rose')) return `rgba(239, 68, 68, ${opacity})`;
  if (raw.includes('purple')) return `rgba(168, 85, 247, ${opacity})`;
  if (raw.includes('orange') || raw.includes('amber')) return `rgba(245, 158, 11, ${opacity})`;
  if (raw.includes('pink')) return `rgba(236, 72, 153, ${opacity})`;
  if (raw.includes('cyan') || raw.includes('teal')) return `rgba(20, 184, 166, ${opacity})`;
  if (raw.includes('yellow')) return `rgba(234, 179, 8, ${opacity})`;
  if (raw.includes('indigo')) return `rgba(99, 102, 241, ${opacity})`;
  if (raw.includes('black')) return `rgba(120, 120, 120, ${opacity})`;
  // Any other colour the browser understands (CSS names such as "violet", oklch(), ...) keeps its own hue.
  if (typeof CSS !== 'undefined' && CSS.supports?.('color', raw)) {
    return `color-mix(in srgb, ${raw} ${Math.round(opacity * 100)}%, transparent)`;
  }
  return `rgba(100, 200, 150, ${opacity})`;
}

// Service colors may be hex, legacy Tailwind classes ("bg-blue-500") or CSS names; resolve to a usable CSS color.
export function cssColor(color: string | null | undefined, fallback = '#22c55e'): string {
  const raw = (color || '').trim();
  if (!raw) return fallback;
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw)) return raw;
  if (/^(rgb|hsl)a?\(/i.test(raw)) return raw;
  if (/blue|green|red|rose|purple|orange|amber|pink|cyan|teal|yellow|indigo|black/i.test(raw)) return colorToRgba(raw, 1);
  if (typeof CSS !== 'undefined' && CSS.supports?.('color', raw)) return raw;
  return fallback;
}
