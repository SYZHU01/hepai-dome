import type { CSSProperties } from 'react';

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

const SYMBOL_MAP: Record<HepaiIconName, string> = {
  add: 'add',
  back: 'arrow_back',
  join: 'check',
  greet: 'waving_hand',
  decline: 'do_not_disturb_on',
  cancel: 'close',
  verified: 'verified_user',
  anonymous: 'visibility_off',
  enter: 'arrow_forward',
  expand: 'expand_more',
  'peer-circle': 'groups',
  footprint: 'stairs',
  'department-hub': 'hub',
  'mood-chart': 'show_chart',
  'blessing-wall': 'favorite',
  'moments-book': 'auto_stories',
  'memoir-scroll': 'auto_awesome_motion',
  'confirm-decline': 'close',
  'session-full': 'group_off',
  'nav-home': 'home',
  'nav-help': 'help_outline',
  'nav-mine': 'person',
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
  return (
    <span
      aria-hidden={ariaHidden}
      className={`material-symbols-outlined inline-block leading-none ${toneClassName ?? TONE_CLASS[name]} ${className}`}
      style={{
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 300, 'GRAD' 0, 'opsz' 24`,
        ...style,
      }}
    >
      {SYMBOL_MAP[name]}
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
