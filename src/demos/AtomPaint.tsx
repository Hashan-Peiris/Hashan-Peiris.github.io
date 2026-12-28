/** Scope each pair of sphere fills to its own diagram. */
export function AtomPaint({ id }: { id: string }) {
  return (
    <defs>
      {['crystal-blue', 'primary'].map(color => (
        <radialGradient id={id + color} key={color} cx="32%" cy="24%" r="80%">
          <stop stopColor="#fff" />
          <stop offset=".18" stopColor={`hsl(var(--${color}) / 1)`} />
          <stop offset=".65" stopColor={`hsl(var(--${color}))`} />
          <stop offset=".89" stopColor={color === 'primary' ? '#874813' : '#164672'} />
          <stop offset="1" stopColor={`hsl(var(--${color}))`} />
        </radialGradient>
      ))}
    </defs>
  );
}
