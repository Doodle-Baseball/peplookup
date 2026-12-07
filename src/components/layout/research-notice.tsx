import Link from 'next/link';
import { RESEARCH_USE_NOTICE } from '@/config/site';
import { WarningIcon } from '@/components/icons/icons';

/** The research-use disclaimer, shown in the site footer on every page. */
export function ResearchNotice() {
  return (
    <div className="mt-10 flex items-start gap-3 rounded-card border border-brand/20 bg-brand-tint px-4 py-3.5 sm:items-center">
      <WarningIcon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warn sm:mt-0" />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted sm:text-sm">
        <span>
          <strong className="font-bold text-content">Research Use Only.</strong>{' '}
          {RESEARCH_USE_NOTICE.replace('Research Use Only. ', '')}
        </span>
        <Link href="/disclaimer" className="font-bold text-brand-strong underline hover:no-underline">
          View full disclaimers →
        </Link>
      </p>
    </div>
  );
}
