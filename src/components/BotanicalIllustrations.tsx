import React from 'react';

export const BrandLeafMark: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="12" fill="#E1ECE3" />
    <circle cx="27" cy="13" r="6" fill="#E9E4F4" />
    <path
      d="M12 28C12 18.5 19 12 28 12C28 21 21.5 28 12 28Z"
      fill="#557F62"
    />
    <path
      d="M12 28C16 24 20.5 19.5 25 15"
      stroke="#FDFBF7"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const WelcomeMeadowIllustration: React.FC = () => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    role="img"
    aria-label="Gentle botanical illustration of sage leaves, lavender sprigs, and a calm morning sun"
    style={{ width: '100%', maxWidth: 340, height: 'auto', display: 'block' }}
  >
    {/* Warm cream backdrop */}
    <rect x="12" y="12" width="336" height="196" rx="28" fill="#F8F4EB" />

    {/* Soft morning sun */}
    <circle cx="272" cy="72" r="34" fill="#EFE8D8" />
    <circle cx="272" cy="72" r="22" fill="#E9E4F4" />

    {/* Abstract organic hills */}
    <path
      d="M12 162C72 132 140 134 206 158C262 178 308 172 348 152V180C348 195.464 335.464 208 320 208H40C24.536 208 12 195.464 12 180V162Z"
      fill="#E1ECE3"
    />
    <path
      d="M12 178C90 156 176 164 252 184C292 194 322 192 348 182V180C348 195.464 335.464 208 320 208H40C24.536 208 12 195.464 12 180V178Z"
      fill="#C5DAC9"
    />

    {/* Tall sage botanical stem */}
    <path
      d="M112 184C112 134 118 96 134 58"
      stroke="#3D644A"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M114 142C90 138 78 122 80 104C98 106 112 120 114 142Z"
      fill="#557F62"
    />
    <path
      d="M117 114C138 108 152 94 150 76C132 78 119 92 117 114Z"
      fill="#9EC0A6"
    />
    <path
      d="M124 84C108 76 102 62 108 46C122 54 128 68 124 84Z"
      fill="#557F62"
    />

    {/* Lavender sprig */}
    <path
      d="M188 184C190 144 196 112 206 82"
      stroke="#6C5B93"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <ellipse cx="198" cy="116" rx="7" ry="11" transform="rotate(-24 198 116)" fill="#BFB3DC" />
    <ellipse cx="212" cy="112" rx="7" ry="11" transform="rotate(24 212 112)" fill="#D5CCE9" />
    <ellipse cx="201" cy="96" rx="6.5" ry="10" transform="rotate(-18 201 96)" fill="#6C5B93" fillOpacity="0.55" />
    <ellipse cx="214" cy="92" rx="6.5" ry="10" transform="rotate(20 214 92)" fill="#BFB3DC" />
    <ellipse cx="207" cy="76" rx="6" ry="9" fill="#6C5B93" fillOpacity="0.7" />

    {/* Floating calm pebble shapes */}
    <circle cx="72" cy="64" r="7" fill="#D5CCE9" />
    <circle cx="242" cy="138" r="5" fill="#9EC0A6" />
  </svg>
);

export const EmptyScheduleIllustration: React.FC = () => (
  <svg
    viewBox="0 0 220 160"
    fill="none"
    role="img"
    aria-label="Calm botanical leaves resting beside an empty planner card"
    style={{ width: 180, height: 'auto', display: 'block', margin: '0 auto' }}
  >
    <circle cx="110" cy="80" r="64" fill="#F1F6F2" />
    <circle cx="152" cy="48" r="20" fill="#E9E4F4" />
    <rect x="64" y="46" width="92" height="72" rx="16" fill="#FFFFFF" stroke="#C5DAC9" strokeWidth="2" />
    <rect x="80" y="64" width="44" height="8" rx="4" fill="#E1ECE3" />
    <rect x="80" y="80" width="60" height="8" rx="4" fill="#EFE8D8" />
    <rect x="80" y="96" width="36" height="8" rx="4" fill="#E9E4F4" />
    <path
      d="M52 118C52 94 64 78 82 74C82 96 70 112 52 118Z"
      fill="#557F62"
    />
    <path
      d="M158 118C174 110 180 94 174 78C158 86 152 102 158 118Z"
      fill="#9EC0A6"
    />
  </svg>
);
