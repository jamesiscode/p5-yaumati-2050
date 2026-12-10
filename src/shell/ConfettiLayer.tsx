import React from 'react';
import { ConfettiPiece } from './types';

interface ConfettiLayerProps {
  pieces: ConfettiPiece[];
}

export const ConfettiLayer: React.FC<ConfettiLayerProps> = ({ pieces }) => {
  if (pieces.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-90 overflow-hidden"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 1.4)}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
};
