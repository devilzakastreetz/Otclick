import { Clock } from 'lucide-react';
import { useData } from '../context/DataContext';
import type { Ticket } from '../lib/types';
import { cn, deadlineLabel, timeAgo } from '../lib/utils';
import { isFinished } from '../lib/workflow';
import { TypeIcon } from './TicketDetail';
import { StatusBadge } from './ui';

/** Строка заявки — в стиле списка операций: круглая иконка, название, статус справа */
export function TicketCard({ ticket: t, showDeadline }: { ticket: Ticket; showDeadline?: boolean }) {
  const { openTicket } = useData();
  const dl = deadlineLabel(t.deadline, t.completed_at);
  return (
    <button
      onClick={() => openTicket(t.id)}
      className="flex w-full items-center gap-4 rounded-3xl px-2 py-3 text-left transition hover:bg-ice active:scale-[0.99]"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-slate-200 text-ink">
        <TypeIcon type={t.type} className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[16px] font-semibold leading-snug text-ink">{t.title}</span>
        <span className="mt-1 flex min-w-0 items-center gap-2">
          <StatusBadge status={t.status} />
          <span className="truncate text-[13px] text-slate-500">{t.location ?? t.category}</span>
        </span>
        {showDeadline && t.deadline && !isFinished(t) && (
          <span
            className={cn(
              'mt-1 inline-flex items-center gap-1 text-xs font-semibold',
              dl.tone === 'bad' && 'text-rose-600',
              dl.tone === 'warn' && 'text-amber-700',
              dl.tone === 'ok' && 'text-forest-soft',
            )}
          >
            <Clock className="h-3 w-3" /> {dl.text}
          </span>
        )}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1 self-start pt-0.5">
        <span className="text-[13px] font-medium text-slate-500">{timeAgo(t.updated_at ?? t.created_at)}</span>
        <span className="text-xs font-semibold text-slate-400">#{t.number}</span>
      </span>
    </button>
  );
}
