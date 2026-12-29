import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

const baseProps = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.65,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
});

export const IconSearch: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export const IconPlay: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

export const IconStar: React.FC<IconProps & { filled?: boolean }> = ({
  size = 16,
  className = '',
  filled = false,
}) => (
  <svg
    {...baseProps(size, className)}
    fill={filled ? 'currentColor' : 'none'}
  >
    <polygon points="12 2.7 14.9 8.6 21.4 9.5 16.7 14.1 17.8 20.6 12 17.5 6.2 20.6 7.3 14.1 2.6 9.5 9.1 8.6 12 2.7" />
  </svg>
);

export const IconEdit: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const IconTrash: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v5" />
    <path d="M14 11v5" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const IconChevronLeft: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const IconPaste: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M9 12h6" />
    <path d="M9 16h4" />
  </svg>
);

export const IconDownload: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M5 20h14" />
  </svg>
);

export const IconUpload: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 15V3" />
    <path d="m7 8 5-5 5 5" />
    <path d="M5 20h14" />
  </svg>
);

export const IconCopy: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);

export const IconGrid: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

export const IconList: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M8 6h13" />
    <path d="M8 12h13" />
    <path d="M8 18h13" />
    <path d="M3 6h.01" />
    <path d="M3 12h.01" />
    <path d="M3 18h.01" />
  </svg>
);

export const IconShuffle: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M16 3h5v5" />
    <path d="M4 20 21 3" />
    <path d="M21 16v5h-5" />
    <path d="m15 15 6 6" />
    <path d="M4 4l5 5" />
  </svg>
);

export const IconNote: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8" />
    <path d="M8 17h5" />
  </svg>
);

export const IconHelp: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.6 9.5a2.5 2.5 0 0 1 4.9.8c0 1.7-2.5 2.2-2.5 3.7" />
    <path d="M12 17h.01" />
  </svg>
);

export const IconSlideOpen: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="m21 3-7 7" />
    <path d="m3 21 7-7" />
  </svg>
);

export const IconRotateCcw: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const IconSun: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);

export const IconMoon: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M20.35 15.35A9 9 0 0 1 8.65 3.65a9 9 0 1 0 11.7 11.7Z" />
  </svg>
);

export const IconContrast: React.FC<IconProps> = ({ size = 15, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none" />
  </svg>
);

export const IconWifiOff: React.FC<IconProps> = ({ size = 14, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="m2 2 20 20" />
    <path d="M8.5 16.5a5 5 0 0 1 7 0" />
    <path d="M5 13a10 10 0 0 1 5.2-2.6" />
    <path d="M16.8 11.3a10 10 0 0 1 2.2 1.7" />
    <path d="M1.4 9.6A15 15 0 0 1 6.7 6" />
    <path d="M10.7 4.7a15 15 0 0 1 11.9 4.9" />
    <path d="M12 20h.01" />
  </svg>
);
