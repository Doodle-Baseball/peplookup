import Link from 'next/link';
import { cn } from '@/lib/cn';
import { supplierGoPath } from '@/lib/go-links';
import { ExternalIcon } from '@/components/icons/icons';
import { PaymentIcon } from '@/components/ui/payment-icon';

export function PaymentModalContent({
  supplierName,
  supplierSlug,
  paymentMethods,
  twoColumnsFrom,
}: {
  supplierName: string;
  supplierSlug: string;
  paymentMethods: readonly string[];
  /** With this many methods or more, the list splits into two columns so a long list stays short. Omit for one column. */
  twoColumnsFrom?: number;
}) {
  const isTwoColumns = twoColumnsFrom !== undefined && paymentMethods.length >= twoColumnsFrom;
  return (
    <div className="space-y-4">
      <ul className={cn(isTwoColumns ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5')}>
        {paymentMethods.map((method) => (
          <li
            key={method}
            className={cn('flex items-center gap-3 rounded-chip bg-surface-sunken', isTwoColumns ? 'min-w-0 p-3' : 'p-4')}
          >
            <PaymentIcon method={method} />
            <p className={cn('font-bold text-content', isTwoColumns && 'min-w-0 break-words text-sm')}>{method}</p>
          </li>
        ))}
      </ul>

      <Link
        href={supplierGoPath(supplierSlug, 'website')}
        target="_blank"
        rel="nofollow sponsored noopener"
        className="inline-flex w-full items-center justify-center gap-2 rounded-chip bg-brand px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-strong"
      >
        Continue
        <span className="font-semibold">{supplierName}</span>
        <ExternalIcon className="h-4 w-4" />
      </Link>
    </div>
  );
}
