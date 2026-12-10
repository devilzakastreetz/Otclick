import { useState, type ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, Check, Hourglass, Lightbulb, MapPin, Repeat2, TriangleAlert, Wrench, X, ZoomIn } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { TYPE_LABEL, wording } from '../lib/constants';
import type { HistoryEntry, Profile, Status, Ticket } from '../lib/types';
import { cn, deadlineLabel, formatDateTime, formatLong, photoUrl } from '../lib/utils';
import { flowFor } from '../lib/workflow';
import { TicketActions } from './TicketActions';
import { Avatar, Chip, PriorityBadge, StarRating, StatusBadge } from './ui';

export function TypeIcon({ type, className }: { type: Ticket['type']; className?: string }) {
  return type === 'problem' ? <Wrench className={className} /> : <Lightbulb className={className} />;
}

/* ----------------------------- Ход работ ------------------------------ */
function stepText(s: Status, current: boolean, mine: boolean, assignee: Profile | null | undefined): string {
  switch (s) {
    case 'Новая': return mine ? 'Вы отправили заявку' : 'Заявка отправлена';
    case 'На рассмотрении': return 'Администратор рассматривает заявку';
    case 'Назначен исполнитель': return assignee ? `Назначен работник: ${assignee.full_name}` : 'Администратор назначает работника';
    case 'Принята в работу': return 'Работник устраняет неполадку';
    case 'На проверке': return 'Отчёт работника на проверке';
    case 'Выполнена': return current && mine ? 'Готово — оцените результат' : 'Неполадка устранена';
    case 'Закрыта': return 'Заявка закрыта';
    case 'Одобрено': return 'Идея одобрена';
    case 'Запланировано': return 'Внедрение запланировано';
    case 'На этапе внедрения': return 'Идея внедряется';
    case 'Внедрено': return current && mine ? 'Идея внедрена — оцените результат' : 'Идея внедрена';
    case 'Отклонено': return 'Заявка отклонена';
    case 'Возвращена на доработку': return 'Возвращена на доработку';
    default: return s;
  }
}

type StepState = 'done' | 'current' | 'todo' | 'alert';
interface Step { status: Status; state: StepState; event?: HistoryEntry }

function buildSteps(t: Ticket, events: HistoryEntry[]): Step[] {
  const flow = flowFor(t.type);
  const lastEvent = (s: Status) => [...events].reverse().find((e) => e.new_status === s);
  const special = t.status === 'Возвращена на доработку' || t.status === 'Отклонено';

  if (!special) {
    const cur = flow.indexOf(t.status);
    return flow.map((s, i) => ({
      status: s,
      state: i < cur || (i === cur && s === 'Закрыта') ? 'done' : i === cur ? 'current' : 'todo',
      event: i <= cur ? lastEvent(s) : undefined,
    }));
  }
  // Возврат / отклонение: пройденные шаги, затем отметка о возврате, затем оставшиеся
  const reached = events.filter((e) => e.new_status !== t.status).map((e) => flow.indexOf(e.new_status)).filter((i) => i >= 0);
  const upTo = reached.length ? Math.max(...reached) : 0;
  const steps: Step[] = flow.slice(0, upTo + 1).map((s) => ({ status: s, state: 'done', event: lastEvent(s) }));
  steps.push({ status: t.status, state: 'alert', event: lastEvent(t.status) });
  if (t.status === 'Возвращена на доработку') {
    const restart = flow.indexOf(t.type === 'problem' ? 'Принята в работу' : 'На этапе внедрения');
    flow.slice(restart).forEach((s) => steps.push({ status: s, state: 'todo' }));
  }
  return steps;
}

function Timeline({ t }: { t: Ticket }) {
  const { profileById, history } = useData();
  const { profile } = useAuth();
  const events = history.filter((h) => h.ticket_id === t.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const assignee = t.assignee_id ? profileById.get(t.assignee_id) : null;
  const steps = buildSteps(t, events);
  const mine = profile?.id === t.author_id;

  return (
    <ol className="py-2">
      {steps.map((st, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={`${st.status}-${i}`} className="relative flex gap-5 pb-7 last:pb-0">
            {!last && <span className="absolute left-[11px] top-8 h-[calc(100%-2.25rem)] w-0.5 rounded-full bg-slate-200" />}
            <span className="flex h-6 w-6 shrink-0 items-center justify-center">
              {st.state === 'done' && <Check className="h-6 w-6 text-forest-soft" strokeWidth={2.5} />}
              {st.state === 'current' && <span className="pulse-dot h-4 w-4 rounded-full bg-lime" />}
              {st.state === 'alert' && <span className="h-4 w-4 rounded-full bg-rose-500" />}
              {st.state === 'todo' && <span className="h-5 w-5 rounded-full border-2 border-slate-300" />}
            </span>
            <span className="-mt-0.5 min-w-0 flex-1">
              {st.state === 'done' && st.event && (
                <span className="block text-[15px] font-medium text-forest-soft">{formatLong(st.event.created_at)}</span>
              )}
              <span
                className={cn(
                  'block text-[17px] leading-snug',
                  st.state === 'done' && 'text-slate-600',
                  st.state === 'current' && 'font-bold text-ink',
                  st.state === 'alert' && 'font-bold text-rose-700',
                  st.state === 'todo' && 'text-slate-400',
                )}
              >
                {stepText(st.status, st.state === 'current', mine, assignee)}
              </span>
              {(st.state === 'current' || st.state === 'alert') && st.event && (
                <span className="mt-0.5 block text-sm text-slate-500">{formatDateTime(st.event.created_at)}</span>
              )}
              {st.event?.comment && st.state !== 'todo' && (
                <span className="mt-1 block text-sm text-slate-500">{wording(st.event.comment)}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------- Детали ------------------------------- */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-slate-100 py-3.5 last:border-0">
      <p className="text-sm text-slate-500">{label}</p>
      <div className="mt-0.5 whitespace-pre-line text-[15px] font-medium text-ink">{children}</div>
    </div>
  );
}

function Photo({ src, label }: { src: string; label: string }) {
  const [zoom, setZoom] = useState(false);
  return (
    <>
      <button onClick={() => setZoom(true)} className="group relative overflow-hidden rounded-3xl bg-slate-100 text-left">
        <img src={photoUrl(src)} alt={label} className="aspect-[4/3] w-full object-cover" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-forest">{label}</span>
        <ZoomIn className="absolute bottom-2 right-2 h-5 w-5 text-white opacity-0 drop-shadow transition group-hover:opacity-100" />
      </button>
      {zoom && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4" onClick={() => setZoom(false)}>
          <img src={photoUrl(src)} alt={label} className="max-h-full max-w-full rounded-xl" />
          <button className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white" aria-label="Закрыть">
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
    </>
  );
}

function Details({ t }: { t: Ticket }) {
  const { profileById, history, feedback } = useData();
  const author = profileById.get(t.author_id);
  const assignee = t.assignee_id ? profileById.get(t.assignee_id) : null;
  const events = history.filter((h) => h.ticket_id === t.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const fb = feedback.filter((f) => f.ticket_id === t.id);
  const dl = deadlineLabel(t.deadline, t.completed_at);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Chip className="px-2.5 py-1 text-sm">{TYPE_LABEL[t.type]}</Chip>
        <PriorityBadge priority={t.priority} />
        {t.is_repeat && <Chip className="bg-amber-50 text-amber-800"><Repeat2 className="h-3 w-3" /> Повторное обращение</Chip>}
      </div>

      {(t.photo_before_url || t.photo_after_url) && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {t.photo_before_url && <Photo src={t.photo_before_url} label="До" />}
          {t.photo_after_url && <Photo src={t.photo_after_url} label="После" />}
        </div>
      )}

      <div className="mt-3">
        <Row label="Описание">{t.description}</Row>
        {t.solution && <Row label={t.type === 'kaizen' ? 'Способ решения' : 'Предлагаемое решение'}>{t.solution}</Row>}
        {t.expected_effect && <Row label="Ожидаемый эффект">{t.expected_effect}</Row>}
        {t.location && (
          <Row label="Место / аудитория">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-pink-500" />{t.location}</span>
          </Row>
        )}
        <Row label="Категория">{t.category}</Row>
        <Row label="Автор">
          <span className="flex items-center gap-2">
            <Avatar profile={author} size={28} />
            {author?.full_name ?? '—'}
            <span className="text-sm font-normal text-slate-400">{author?.position}</span>
          </span>
        </Row>
        <Row label="Работник">
          {assignee ? (
            <span className="flex items-center gap-2">
              <Avatar profile={assignee} size={28} />
              {assignee.full_name}
              <span className="text-sm font-normal text-slate-400">{assignee.department}</span>
            </span>
          ) : (
            <span className="text-slate-400">Не назначен</span>
          )}
        </Row>
        {t.deadline && (
          <Row label="Срок устранения">
            {formatDateTime(t.deadline)}{' '}
            <span className={cn('ml-1 text-sm', dl.tone === 'bad' && 'text-rose-600', dl.tone === 'warn' && 'text-amber-700', dl.tone === 'ok' && 'text-forest-soft')}>
              · {dl.text}
            </span>
          </Row>
        )}
        {(t.feasibility || t.resources || t.risks || t.admin_comment) && (
          <div className="my-3 rounded-2xl bg-ice p-4">
            <p className="mb-2 text-sm font-semibold text-ink">Оценка администрации</p>
            <dl className="space-y-2 text-sm">
              {t.feasibility && <Def k="Целесообразность" v={t.feasibility} />}
              {t.resources && <Def k="Ресурсы" v={t.resources} />}
              {t.risks && <Def k="Риски" v={t.risks} />}
              {t.admin_comment && <Def k="Решение" v={t.admin_comment} />}
            </dl>
          </div>
        )}
        {t.report_comment && <Row label="Отчёт работника">{t.report_comment}</Row>}
      </div>

      {fb.map((f) => (
        <div key={f.id} className="mt-3 rounded-3xl bg-forest p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Оценка студента</p>
            <StarRating value={f.rating} size={20} />
          </div>
          {f.comment && <p className="mt-2 text-[15px] text-white/85">«{f.comment}»</p>}
        </div>
      ))}

      <h3 className="mb-3 mt-7 text-lg font-bold text-ink">Журнал изменений</h3>
      <ol className="space-y-3">
        {events.map((h) => {
          const actor = h.actor_id ? profileById.get(h.actor_id) : null;
          return (
            <li key={h.id} className="rounded-2xl bg-ice px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={h.new_status} />
                <span className="text-xs text-slate-500">{formatDateTime(h.created_at)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {actor?.full_name ?? 'Система'}
                {h.comment && <span className="text-slate-500"> — {wording(h.comment)}</span>}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Def({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-slate-500">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  );
}

function Callout({ tone, icon, title, children }: { tone: 'warn' | 'bad'; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className={cn('mt-4 flex gap-3 rounded-2xl p-4', tone === 'bad' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-900')}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-sm">{children}</p>
      </div>
    </div>
  );
}

/* ------------------------------ Карточка ------------------------------ */
export function TicketDetail({ ticket: t, onClose }: { ticket: Ticket; onClose?: () => void }) {
  const [tab, setTab] = useState<'updates' | 'details'>('updates');

  return (
    <div className="pb-8">
      {/* Серая шапка, как на референсе */}
      <div className="-mx-6 bg-ice px-6 pb-7 pt-5">
        <div className="flex items-center justify-between">
          {onClose ? (
            <button onClick={onClose} className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200/70 text-forest transition hover:bg-slate-200" aria-label="Назад">
              <ArrowLeft className="h-6 w-6" />
            </button>
          ) : <span />}
          <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-forest">#{t.number}</span>
        </div>
        <div className="mt-2 flex flex-col items-center text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-slate-300 bg-white/60 text-forest">
            <TypeIcon type={t.type} className="h-9 w-9" />
          </span>
          <p className="mt-3 text-[15px] text-slate-500">{t.type === 'problem' ? 'Неполадка' : 'Идея улучшения'} · {formatDateTime(t.created_at)}</p>
          <h2 className="mt-1 text-[28px] font-extrabold leading-tight text-ink">{t.title}</h2>
          {t.location && (
            <p className="mt-1 inline-flex items-center gap-1 text-[15px] text-slate-600"><MapPin className="h-4 w-4 text-pink-500" />{t.location}</p>
          )}
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white py-1 pl-1 pr-4">
            <StatusBadge status={t.status} className="py-1 text-sm" />
            <span className="text-sm font-semibold text-forest">текущий статус</span>
          </span>
        </div>
      </div>

      {/* Переключатель «Ход работ / Детали» */}
      <div className="mt-5 flex rounded-full bg-ice p-1">
        {(['updates', 'details'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn('h-12 flex-1 rounded-full text-[16px] font-semibold text-forest transition', tab === k ? 'bg-white shadow-sm' : 'hover:bg-white/50')}
          >
            {k === 'updates' ? 'Ход работ' : 'Детали'}
          </button>
        ))}
      </div>

      {t.status === 'Отклонено' && t.rejection_reason && (
        <Callout tone="bad" icon={<TriangleAlert className="h-5 w-5" />} title="Причина отклонения">{t.rejection_reason}</Callout>
      )}
      {t.status === 'Возвращена на доработку' && t.return_reason && (
        <Callout tone="warn" icon={<AlertTriangle className="h-5 w-5" />} title="Что нужно доделать">{t.return_reason}</Callout>
      )}
      {t.delay_reason && !['Закрыта', 'Выполнена', 'Внедрено'].includes(t.status) && (
        <Callout tone="warn" icon={<Hourglass className="h-5 w-5" />} title="Причина задержки">{t.delay_reason}</Callout>
      )}

      <div className="mt-6">{tab === 'updates' ? <Timeline t={t} /> : <Details t={t} />}</div>

      <div className="mt-8">
        <TicketActions ticket={t} />
      </div>
    </div>
  );
}

/** Полноэкранная карточка заявки (мобильный вид) */
export function TicketSheet() {
  const { openTicketId, openTicket, ticketById } = useData();
  const t = openTicketId ? ticketById.get(openTicketId) : null;
  if (!t) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-ink/40" onClick={() => openTicket(null)}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-in w-full max-w-[480px] overflow-y-auto bg-white px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        <TicketDetail ticket={t} onClose={() => openTicket(null)} />
      </div>
    </div>
  );
}
