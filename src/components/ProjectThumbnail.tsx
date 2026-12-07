import React from 'react';
import { ProjectItem } from '../data/projects';

interface ProjectThumbnailProps {
  type: ProjectItem['thumbnailType'];
  hovered: boolean;
  reduceMotion: boolean;
}

export const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({
  type,
  hovered,
  reduceMotion,
}) => {
  const active = hovered && !reduceMotion;

  return (
    <div className="relative w-full h-40 bg-[var(--bg)] border border-[var(--border)] overflow-hidden flex items-center justify-center">
      {type === 'veridocs' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          <rect x="44" y="14" width="152" height="92" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
          <rect x="56" y="26" width="52" height="12" fill="none" stroke="var(--accent)" strokeWidth="1.2" />
          <rect x="56" y="46" width="128" height="8" fill="var(--border)" />
          <rect x="56" y="62" width="96" height="8" fill="var(--border)" />
          <rect x="132" y="78" width="52" height="16" fill="none" stroke="var(--accent)" strokeWidth="1.2" />
          <line
            x1="44"
            y1={active ? '96' : '22'}
            x2="196"
            y2={active ? '96' : '22'}
            stroke="var(--accent)"
            strokeWidth="1.5"
            className="transition-all duration-700 ease-out"
          />
        </svg>
      )}

      {type === 'nsir' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          {[
            [40, 35, 110, 25],
            [40, 85, 110, 60],
            [110, 25, 185, 45],
            [110, 60, 185, 45],
            [110, 60, 185, 90],
          ].map(([x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={active ? 'var(--accent)' : 'var(--border-strong)'}
              strokeWidth="1.2"
              strokeDasharray={active ? '4 2' : '0'}
              className="transition-all duration-500"
            />
          ))}
          {[
            [40, 35],
            [40, 85],
            [110, 25],
            [110, 60],
            [185, 45],
            [185, 90],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={active ? 6 : 4.5}
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth="1.5"
              className="transition-all duration-300"
            />
          ))}
        </svg>
      )}

      {type === '5g' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          <path
            d={
              active
                ? 'M10 85 Q45 20 80 65 T150 35 T230 60'
                : 'M10 75 Q45 45 80 70 T150 55 T230 70'
            }
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            className="transition-all duration-700"
          />
          <path
            d="M10 92 Q60 72 110 86 T230 82"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </svg>
      )}

      {type === 'notifyhub' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          {[30, 60, 90].map((y, idx) => (
            <g key={y}>
              <line x1="20" y1={y} x2="220" y2={y} stroke="var(--border)" strokeWidth="1" />
              <circle
                cx={active ? 190 - idx * 25 : 55 + idx * 18}
                cy={y}
                r="5"
                fill="var(--accent)"
                className="transition-all duration-700 ease-out"
              />
            </g>
          ))}
        </svg>
      )}

      {type === 'password' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          {[
            { y: 24, w: active ? 175 : 130, label: 'Argon2id', accent: true },
            { y: 48, w: active ? 115 : 90, label: 'scrypt', accent: false },
            { y: 72, w: active ? 78 : 65, label: 'bcrypt', accent: false },
            { y: 96, w: 22, label: 'PBKDF2', accent: false },
          ].map((bar) => (
            <g key={bar.label}>
              <rect
                x="24"
                y={bar.y - 6}
                width={bar.w}
                height="10"
                fill={bar.accent ? 'var(--accent)' : 'var(--border-strong)'}
                className="transition-all duration-500"
              />
            </g>
          ))}
        </svg>
      )}

      {type === 'bridges' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          <circle
            cx="120"
            cy="60"
            r={active ? 40 : 28}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            className="transition-all duration-1000 ease-in-out"
          />
          <circle
            cx="120"
            cy="60"
            r={active ? 22 : 14}
            fill="rgba(var(--accent-rgb), 0.14)"
            stroke="var(--border-strong)"
            strokeWidth="1"
            className="transition-all duration-1000 ease-in-out"
          />
        </svg>
      )}

      {type === 'nextwave' && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          <line x1="120" y1="22" x2="70" y2="60" stroke="var(--border-strong)" />
          <line x1="120" y1="22" x2="170" y2="60" stroke="var(--border-strong)" />
          <line x1="70" y1="60" x2="45" y2="96" stroke="var(--border-strong)" />
          <line x1="70" y1="60" x2="95" y2="96" stroke="var(--border-strong)" />
          <line x1="170" y1="60" x2="145" y2="96" stroke="var(--border-strong)" />
          <line x1="170" y1="60" x2="195" y2="96" stroke="var(--border-strong)" />
          {[
            [120, 22],
            [70, 60],
            [170, 60],
            [45, 96],
            [95, 96],
            [145, 96],
            [195, 96],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={active ? 6 : 4}
              fill={i === 0 ? 'var(--accent)' : 'var(--bg)'}
              stroke="var(--accent)"
              strokeWidth="1.4"
              className="transition-all duration-300"
            />
          ))}
        </svg>
      )}

      {(type === 'raktasetu' || type === 'nft' || type === 'indihoney' || type === 'deepfake') && (
        <svg viewBox="0 0 240 120" className="w-full h-full">
          {Array.from({ length: 14 }).map((_, i) => {
            const h = active ? 24 + ((i * 19) % 58) : 16 + ((i * 13) % 36);
            return (
              <rect
                key={i}
                x={24 + i * 14}
                y={60 - h / 2}
                width="6"
                height={h}
                fill={i % 3 === 0 ? 'var(--accent)' : 'var(--border-strong)'}
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
      )}

      <span className="absolute bottom-2 right-2 font-mono text-[9px] tracking-widest text-[var(--text-muted)] uppercase">
        {active ? 'SIM // ACTIVE' : 'SIM // IDLE'}
      </span>
    </div>
  );
};
