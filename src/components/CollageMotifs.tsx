import React from 'react';

interface PostageStampProps {
  id: string;
  label: string;
  bg?: string;
  className?: string;
  fontSize?: number;
}

export const PostageStamp: React.FC<PostageStampProps> = ({
  id,
  label,
  bg = '#965000',
  className = 'stamp',
  fontSize = 34,
}) => {
  const maskId = `pf-${id}`;
  return (
    <svg className={className} viewBox="0 0 84 104" width="84" height="104" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="84" height="104" fill="#fff" />
          <g fill="#000">
            {[5, 15, 25, 35, 45, 55, 65, 75].map((cx) => (
              <React.Fragment key={cx}>
                <circle cx={cx} cy="0" r="3.2" />
                <circle cx={cx} cy="104" r="3.2" />
              </React.Fragment>
            ))}
            {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map((cy) => (
              <React.Fragment key={cy}>
                <circle cx="0" cy={cy} r="3.2" />
                <circle cx="84" cy={cy} r="3.2" />
              </React.Fragment>
            ))}
          </g>
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <rect width="84" height="104" fill="#FBF7EE" />
        <rect x="8" y="8" width="68" height="88" fill={bg} opacity="0.92" />
        <rect
          x="8"
          y="8"
          width="68"
          height="88"
          fill="none"
          stroke="#FBF7EE"
          strokeWidth="1"
          opacity="0.7"
        />
        <text
          x="42"
          y="62"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontStyle="italic"
          fontWeight="600"
          fontSize={fontSize}
          fill="#FBF7EE"
        >
          {label}
        </text>
      </g>
    </svg>
  );
};

interface PostmarkProps {
  id: string;
  className?: string;
}

export const Postmark: React.FC<PostmarkProps> = ({id, className = 'pm'}) => {
  const pathId = `pmc-${id}`;
  return (
    <svg className={className} viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
      <defs>
        <path id={pathId} d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <g fill="none" stroke="#4A3F35" strokeWidth="1.4">
        <circle cx="60" cy="60" r="55" />
        <circle cx="60" cy="60" r="33" />
      </g>
      <text fontFamily="Jost, sans-serif" fontSize="10" letterSpacing="3" fill="#4A3F35">
        <textPath href={`#${pathId}`}>АТЫРАУ · КЛАБ · ОТКРЫТКА ·</textPath>
      </text>
      <path d="M44 54h32M44 61h32M44 68h32" stroke="#4A3F35" strokeWidth="1.2" fill="none" />
    </svg>
  );
};

export const PaintingIcon = () => (
  <svg
    viewBox="0 0 48 48"
    width="44"
    height="44"
    fill="none"
    stroke="#4A3F35"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="6" y="8" width="36" height="30" rx="1" />
    <path d="M6 32l10-10 8 8 8-12 10 14" />
    <circle cx="33" cy="16" r="2.5" />
  </svg>
);

export const LiteratureIcon = () => (
  <svg
    viewBox="0 0 48 48"
    width="44"
    height="44"
    fill="none"
    stroke="#4A3F35"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M24 12C18 8 10 8 5 10v28c5-2 13-2 19 2 6-4 14-4 19-2V10c-5-2-13-2-19 2zM24 12v28" />
  </svg>
);

export const PsychologyIcon = () => (
  <svg
    viewBox="0 0 48 48"
    width="44"
    height="44"
    fill="none"
    stroke="#4A3F35"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 6h18l8 8v28H12z" />
    <path d="M30 6v8h8M17 24h16M17 30h16M17 36h10" />
  </svg>
);

export const ConversationIcon = () => (
  <svg
    viewBox="0 0 48 48"
    width="44"
    height="44"
    fill="none"
    stroke="#4A3F35"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 10h24v16H17l-7 6v-6H6z" />
    <path d="M22 30h4l6 5v-5h6V18h-6" />
  </svg>
);

export const BotanicalSketch = () => (
  <svg
    className="w-[62%] h-auto opacity-85"
    viewBox="0 0 120 220"
    fill="none"
    stroke="#4A3F35"
    strokeWidth="1.3"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M60 215C58 160 66 110 60 20" />
    <path d="M60 170C40 160 28 144 24 124C44 128 56 144 60 170Z" />
    <path d="M60 140C80 130 94 114 98 94C78 98 64 114 60 140Z" />
    <path d="M60 100C42 92 32 78 30 60C48 64 58 78 60 100Z" />
    <path d="M60 70C76 62 86 50 88 34C72 38 62 50 60 70Z" />
    <path d="M60 40C70 34 76 26 78 16C68 20 62 28 60 40Z" />
  </svg>
);
