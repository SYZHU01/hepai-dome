import type { CSSProperties } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, CircleHelp,
  CircleMinus, EyeOff, Footprints, Hand, Heart, House, Network,
  Plus, ScrollText, ShieldCheck, TrendingUp, UserRound, UsersRound,
  UserRoundX, X,
  type LucideIcon,
} from 'lucide-react';

export type HepaiIconName =
  | 'add'
  | 'back'
  | 'join'
  | 'greet'
  | 'decline'
  | 'cancel'
  | 'verified'
  | 'anonymous'
  | 'enter'
  | 'expand'
  | 'peer-circle'
  | 'footprint'
  | 'department-hub'
  | 'mood-chart'
  | 'blessing-wall'
  | 'moments-book'
  | 'memoir-scroll'
  | 'confirm-decline'
  | 'session-full'
  | 'nav-home'
  | 'nav-help'
  | 'nav-mine';

// Bundle SVGs locally so a failed font request cannot expose icon names as text.
const ICON_MAP: Record<HepaiIconName, LucideIcon> = {
  add: Plus,
  back: ArrowLeft,
  join: Check,
  greet: Hand,
  decline: CircleMinus,
  cancel: X,
  verified: ShieldCheck,
  anonymous: EyeOff,
  enter: ArrowRight,
  expand: ChevronDown,
  'peer-circle': UsersRound,
  footprint: Footprints,
  'department-hub': Network,
  'mood-chart': TrendingUp,
  'blessing-wall': Heart,
  'moments-book': BookOpen,
  'memoir-scroll': ScrollText,
  'confirm-decline': X,
  'session-full': UserRoundX,
  'nav-home': House,
  'nav-help': CircleHelp,
  'nav-mine': UserRound,
};

const TONE_CLASS: Record<HepaiIconName, string> = {
  add: 'text-[var(--hp-primary)]',
  back: 'text-[var(--hp-outline)]',
  join: 'text-[var(--hp-secondary)]',
  greet: 'text-[var(--hp-primary)]',
  decline: 'text-[var(--hp-outline)]',
  cancel: 'text-[var(--hp-error)]',
  verified: 'text-[var(--hp-primary)]',
  anonymous: 'text-[var(--hp-inverse-surface)]',
  enter: 'text-[var(--hp-tertiary)]',
  expand: 'text-[var(--hp-primary)]',
  'peer-circle': 'text-[var(--hp-primary)]',
  footprint: 'text-[var(--hp-secondary)]',
  'department-hub': 'text-[var(--hp-outline)]',
  'mood-chart': 'text-[var(--hp-tertiary)]',
  'blessing-wall': 'text-[var(--hp-error)]',
  'moments-book': 'text-[var(--hp-primary)]',
  'memoir-scroll': 'text-[var(--hp-primary)]',
  'confirm-decline': 'text-[var(--hp-error)]',
  'session-full': 'text-[var(--hp-outline)]',
  'nav-home': 'text-[var(--hp-primary)]',
  'nav-help': 'text-[var(--hp-primary)]',
  'nav-mine': 'text-[var(--hp-primary)]',
};

interface HepaiIconProps {
  name: HepaiIconName;
  className?: string;
  toneClassName?: string;
  filled?: boolean;
  style?: CSSProperties;
  'aria-hidden'?: boolean;
}

export default function HepaiIcon({
  name,
  className = 'text-[20px]',
  toneClassName,
  filled = false,
  style,
  'aria-hidden': ariaHidden = true,
}: HepaiIconProps) {
  const Icon = ICON_MAP[name];

  return (
    <span
      aria-hidden={ariaHidden}
      translate="no"
      className={`notranslate inline-flex shrink-0 items-center justify-center leading-none align-middle ${toneClassName ?? TONE_CLASS[name]} ${className}`}
      style={style}
    >
      <Icon
        aria-hidden="true"
        size="1em"
        strokeWidth={filled ? 2.4 : 1.8}
      />
    </span>
  );
}

export const getDailyCardPrimaryIcon = (type: 'peer' | 'scene' | 'info'): HepaiIconName => {
  switch (type) {
    case 'peer':
      return 'greet';
    case 'scene':
      return 'join';
    default:
      return 'add';
  }
};
