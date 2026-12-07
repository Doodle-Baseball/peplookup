import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * A small raised tile for one payment method, chosen from the free-text name a
 * supplier lists ("Visa card", "ACH/Wire Transfer", "Bitcoin (BTC)"...).
 * Brands get their colours and initials; everything else gets a plain card,
 * bank or wallet icon, so an unrecognised name still shows something neutral.
 */

type PaymentIconKind =
  | 'visa'
  | 'mastercard'
  | 'amex'
  | 'discover'
  | 'apple-pay'
  | 'google-pay'
  | 'paypal'
  | 'usdt'
  | 'usdc'
  | 'ethereum'
  | 'bitcoin'
  | 'zelle'
  | 'venmo'
  | 'cash-app'
  | 'chime'
  | 'interac'
  | 'klarna'
  | 'afterpay'
  | 'pay-later'
  | 'square'
  | 'bank'
  | 'card'
  | 'wallet';

/** First match wins, so specific brands sit above the generic groups they'd also match. */
const MATCHERS: readonly { kind: PaymentIconKind; pattern: RegExp }[] = [
  { kind: 'visa', pattern: /\bvisa\b/i },
  { kind: 'mastercard', pattern: /master\s*card/i },
  { kind: 'amex', pattern: /amex|american express/i },
  { kind: 'discover', pattern: /discover/i },
  { kind: 'apple-pay', pattern: /apple\s*pay/i },
  { kind: 'google-pay', pattern: /google\s*pay/i },
  { kind: 'paypal', pattern: /paypal/i },
  { kind: 'usdt', pattern: /\busdt\b|tether/i },
  // Above Ethereum, so "USDC (Ethereum)" shows the USDC coin.
  { kind: 'usdc', pattern: /\busdc\b/i },
  { kind: 'ethereum', pattern: /ethereum/i },
  { kind: 'bitcoin', pattern: /crypto|bitcoin|\bbtc\b|plisio/i },
  { kind: 'zelle', pattern: /zelle/i },
  { kind: 'venmo', pattern: /venmo/i },
  { kind: 'cash-app', pattern: /cash\s*app/i },
  { kind: 'chime', pattern: /chime/i },
  { kind: 'interac', pattern: /interac/i },
  { kind: 'klarna', pattern: /klarna/i },
  { kind: 'afterpay', pattern: /afterpay/i },
  { kind: 'pay-later', pattern: /affirm|pay later/i },
  { kind: 'square', pattern: /\bsquare\b/i },
  { kind: 'bank', pattern: /\bach\b|wire|bank|e-?check|edebit|plaid|link money/i },
  { kind: 'card', pattern: /card|credit|debit|diners|jcb/i },
];

function paymentIconKind(method: string): PaymentIconKind {
  return MATCHERS.find(({ pattern }) => pattern.test(method))?.kind ?? 'wallet';
}

const FONT = 'Arial, Helvetica, sans-serif';

function Glyph({ children, size, fill = '#FFFFFF', x = 20, y, italic = false }: {
  children: ReactNode;
  size: number;
  fill?: string;
  x?: number;
  y?: number;
  italic?: boolean;
}) {
  return (
    <text
      x={x}
      y={y ?? 20 + size * 0.36}
      textAnchor="middle"
      fontFamily={FONT}
      fontWeight={900}
      fontSize={size}
      fontStyle={italic ? 'italic' : undefined}
      fill={fill}
    >
      {children}
    </text>
  );
}

function MastercardMark() {
  const clipId = useId();
  return (
    <>
      <clipPath id={clipId}>
        <circle cx="15.5" cy="20" r="8.5" />
      </clipPath>
      <circle cx="15.5" cy="20" r="8.5" fill="#EB001B" />
      <circle cx="24.5" cy="20" r="8.5" fill="#F79E1B" />
      <circle cx="24.5" cy="20" r="8.5" fill="#FF5F00" clipPath={`url(#${clipId})`} />
    </>
  );
}

const ICONS: Readonly<Record<PaymentIconKind, { background: string; mark: () => ReactNode }>> = {
  visa: { background: '#FFFFFF', mark: () => <Glyph size={13} fill="#1A1F71" italic>VISA</Glyph> },
  mastercard: { background: '#FFFFFF', mark: () => <MastercardMark /> },
  amex: { background: '#1F72CD', mark: () => <Glyph size={10.5}>AMEX</Glyph> },
  discover: {
    background: '#FFFFFF',
    mark: () => (
      <>
        <circle cx="20" cy="20" r="8" fill="#F47216" />
        <circle cx="20" cy="20" r="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
      </>
    ),
  },
  'apple-pay': {
    background: '#000000',
    mark: () => (
      <>
        <circle cx="9.5" cy="21.5" r="3.4" fill="#FFFFFF" />
        <circle cx="13.3" cy="21.5" r="3.4" fill="#FFFFFF" />
        <circle cx="11.4" cy="23.8" r="3" fill="#FFFFFF" />
        <ellipse cx="12.6" cy="15.8" rx="1" ry="2.1" transform="rotate(35 12.6 15.8)" fill="#FFFFFF" />
        <Glyph size={10} x={28} y={24.5}>Pay</Glyph>
      </>
    ),
  },
  'google-pay': {
    background: '#FFFFFF',
    mark: () => (
      <>
        <Glyph size={15} fill="#4285F4" x={12} y={25.5}>G</Glyph>
        <Glyph size={10} fill="#5F6368" x={27.5} y={24.5}>Pay</Glyph>
      </>
    ),
  },
  paypal: {
    background: '#FFFFFF',
    mark: () => (
      <>
        <Glyph size={22} fill="#003087" x={18} y={29} italic>P</Glyph>
        <Glyph size={22} fill="#009CDE" x={22} y={26} italic>P</Glyph>
      </>
    ),
  },
  usdt: { background: '#26A17B', mark: () => <Glyph size={20}>₮</Glyph> },
  usdc: {
    background: '#2775CA',
    mark: () => (
      <>
        <circle cx="20" cy="20" r="11" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        <Glyph size={15}>$</Glyph>
      </>
    ),
  },
  ethereum: {
    background: '#627EEA',
    mark: () => (
      <>
        <polygon points="20,7 28,20.5 20,25 12,20.5" fill="#FFFFFF" />
        <polygon points="20,27 28,22.5 20,33 12,22.5" fill="#FFFFFF" fillOpacity="0.8" />
      </>
    ),
  },
  bitcoin: { background: '#F7931A', mark: () => <Glyph size={22}>₿</Glyph> },
  zelle: { background: '#6D1ED4', mark: () => <Glyph size={22}>Z</Glyph> },
  venmo: { background: '#008CFF', mark: () => <Glyph size={22} italic>V</Glyph> },
  'cash-app': { background: '#00D632', mark: () => <Glyph size={22}>$</Glyph> },
  chime: { background: '#1EC677', mark: () => <Glyph size={10}>chime</Glyph> },
  interac: { background: '#FDB913', mark: () => <Glyph size={8.5} fill="#000000">Interac</Glyph> },
  klarna: { background: '#FFB3C7', mark: () => <Glyph size={20} fill="#0B051D">K</Glyph> },
  afterpay: { background: '#B2FCE4', mark: () => <Glyph size={20} fill="#000000">A</Glyph> },
  'pay-later': {
    background: '#7C3AED',
    mark: () => (
      <>
        <circle cx="20" cy="20" r="10" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M20 20 V10 A10 10 0 0 1 30 20 Z" fill="#FFFFFF" />
      </>
    ),
  },
  square: {
    background: '#000000',
    mark: () => (
      <>
        <rect x="10" y="10" width="20" height="20" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <rect x="16.5" y="16.5" width="7" height="7" rx="1" fill="#FFFFFF" />
      </>
    ),
  },
  bank: {
    background: '#334155',
    mark: () => (
      <g fill="#FFFFFF">
        <polygon points="20,8.5 31.5,15 8.5,15" />
        <rect x="11" y="17" width="3.2" height="9" />
        <rect x="18.4" y="17" width="3.2" height="9" />
        <rect x="25.8" y="17" width="3.2" height="9" />
        <rect x="8.5" y="27.5" width="23" height="3" rx="0.5" />
      </g>
    ),
  },
  card: {
    background: '#1E293B',
    mark: () => (
      <>
        <rect x="8" y="11.5" width="24" height="17" rx="2.5" fill="#FFFFFF" />
        <rect x="8" y="15" width="24" height="3.2" fill="#1E293B" />
        <rect x="11" y="22" width="6" height="3.5" rx="0.8" fill="#F5A524" />
      </>
    ),
  },
  wallet: {
    background: '#475569',
    mark: () => (
      <>
        <rect x="9" y="12" width="22" height="16" rx="3" fill="#FFFFFF" />
        <rect x="23" y="17.5" width="8" height="5" rx="1.5" fill="#CBD5E1" />
        <circle cx="26" cy="20" r="1.2" fill="#475569" />
      </>
    ),
  },
};

/** Decorative: the caller always shows the method's name beside it. */
export function PaymentIcon({ method, className }: { method: string; className?: string }) {
  const { background, mark: Mark } = ICONS[paymentIconKind(method)];
  return (
    <span aria-hidden="true" className={cn('icon-3d relative inline-block h-10 w-10 shrink-0 overflow-hidden rounded-chip', className)}>
      <svg viewBox="0 0 40 40" className="h-full w-full">
        <rect width="40" height="40" fill={background} />
        <Mark />
      </svg>
    </span>
  );
}
