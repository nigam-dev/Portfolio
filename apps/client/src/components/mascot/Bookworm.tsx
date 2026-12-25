export type BookwormState = 'idle' | 'thinking' | 'answering';

export function Bookworm({ state }: { state: BookwormState }) {
  return (
    <div className={`bookworm bookworm--${state}`} role="img" aria-label="A little bookworm">
      <svg width="64" height="40" viewBox="0 0 64 40" xmlns="http://www.w3.org/2000/svg">
        <g className="bookworm-body">
          <ellipse className="segment segment-1" cx="12" cy="26" rx="8" ry="7" fill="var(--color-gold)" />
          <ellipse className="segment segment-2" cx="26" cy="22" rx="8" ry="7" fill="var(--color-gold-bright)" />
          <ellipse className="segment segment-3" cx="40" cy="26" rx="8" ry="7" fill="var(--color-gold)" />
          <circle className="segment segment-head" cx="52" cy="20" r="7" fill="var(--color-gold-bright)" />
          <circle cx="54.5" cy="18" r="1.1" fill="var(--color-leather-dark)" />
        </g>
      </svg>
    </div>
  );
}
