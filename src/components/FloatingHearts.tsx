import type { CSSProperties } from 'react';

interface HeartConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  sway: string;
  color: string;
}

const HEARTS: HeartConfig[] = [
  { id: 1, left: '8%', size: 12, duration: '17s', delay: '0s', opacity: 0.24, sway: '16px', color: '#D88D96' },
  { id: 2, left: '22%', size: 15, duration: '21s', delay: '3.5s', opacity: 0.18, sway: '-20px', color: '#C47D7E' },
  { id: 3, left: '38%', size: 10, duration: '15s', delay: '7s', opacity: 0.26, sway: '12px', color: '#E39FA8' },
  { id: 4, left: '54%', size: 14, duration: '19s', delay: '2s', opacity: 0.2, sway: '-14px', color: '#C47D7E' },
  { id: 5, left: '70%', size: 11, duration: '16s', delay: '5.5s', opacity: 0.25, sway: '22px', color: '#D88D96' },
  { id: 6, left: '84%', size: 16, duration: '22s', delay: '1.2s', opacity: 0.17, sway: '-18px', color: '#E39FA8' },
  { id: 7, left: '93%', size: 10, duration: '18s', delay: '9s', opacity: 0.22, sway: '-10px', color: '#C47D7E' },
  { id: 8, left: '15%', size: 11, duration: '20s', delay: '11s', opacity: 0.2, sway: '15px', color: '#E39FA8' },
];

export function FloatingHearts() {
  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      aria-hidden="true"
    >
      {HEARTS.map((heart) => {
        const style = {
          left: heart.left,
          '--heart-duration': heart.duration,
          '--heart-delay': heart.delay,
          '--heart-opacity': heart.opacity,
          '--heart-sway': heart.sway,
        } as CSSProperties;

        return (
          <div key={heart.id} className="floating-heart" style={style}>
            <svg
              width={heart.size}
              height={heart.size}
              viewBox="0 0 24 24"
              fill={heart.color}
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
