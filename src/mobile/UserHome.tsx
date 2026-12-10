import { useState, type ReactNode } from 'react';
import { ArrowUpRight, CheckCircle2, CircleHelp, Hammer, Plus, Star, X } from 'lucide-react';
import { useMe } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { TicketCard } from '../components/TicketCard';
import { Logo } from '../components/Logo';
import { cn, firstName } from '../lib/utils';
import { awaitsConfirmation, isFinished } from '../lib/workflow';
import { useMobile } from './MobileApp';

export function UserHome() {
  const me = useMe();
  const { tickets } = useData();
  const { hidden, setTab, startNew, showHelp } = useMobile();
  const [promo, setPromo] = useState(() => localStorage.getItem('otclick-promo') !== 'off');

  const mine = tickets.filter((t) => t.author_id === me.id).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const active = mine.filter((t) => !isFinished(t));
  const toRate = mine.filter(awaitsConfirmation);
  const done = mine.filter((t) => t.status === 'Закрыта');

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-[36px] font-extrabold leading-[1.05] text-ink">Привет, {firstName(me.full_name)}</h1>
          <button onClick={showHelp} aria-label="Как это работает" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-slate-200 text-forest transition hover:bg-ice">
            <CircleHelp className="h-5 w-5" />
          </button>
        </div>
        <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5">
          <Pill active onClick={() => startNew('problem')}>Сообщить о неполадке</Pill>
          <Pill onClick={() => setTab('mine')}>Мои заявки</Pill>
          <Pill onClick={() => startNew('kaizen')}>Идея</Pill>
        </div>
      </div>

      {/* Карточки-сводки, как карточки счетов */}
      <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5">
        <SummaryCard icon={<Hammer />} title="В работе" value={active.length} hidden={hidden} tone="lime" onClick={() => setTab('mine')} note="заявок решаются сейчас" />
        <SummaryCard icon={<Star />} title="Ждут оценки" value={toRate.length} hidden={hidden} tone="dark" onClick={() => setTab('mine')} note="оцените работу на 5 звёзд" />
        <SummaryCard icon={<CheckCircle2 />} title="Закрыто" value={done.length} hidden={hidden} onClick={() => setTab('mine')} note="неполадок устранено" />
        <button
          onClick={() => startNew('problem')}
          className="flex h-[196px] w-[210px] shrink-0 snap-start flex-col justify-between rounded-[28px] border-2 border-dashed border-slate-300 p-5 text-left transition hover:bg-ice"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-slate-300 text-ink"><Plus className="h-7 w-7" /></span>
            <span className="text-xl font-bold text-ink">Новая</span>
          </span>
          <span className="text-[15px] leading-snug text-slate-500">Фото, место и пара слов — заявка уйдёт администратору</span>
        </button>
      </div>

      <section>
        <div className="mb-2 flex items-end justify-between">
          <h2 className="text-[26px] font-extrabold text-ink">Заявки</h2>
          <button onClick={() => setTab('mine')} className="text-[16px] font-semibold text-forest underline decoration-2 underline-offset-4">Все</button>
        </div>
        <div className="-mx-2">
          {mine.slice(0, 4).map((t) => <TicketCard key={t.id} ticket={t} />)}
          {!mine.length && (
            <div className="mx-2 rounded-3xl bg-ice p-6 text-center">
              <p className="font-semibold text-ink">Пока нет заявок</p>
              <p className="mt-1 text-sm text-slate-500">Заметили сломанный проектор или протечку? Сообщите — это займёт минуту.</p>
            </div>
          )}
        </div>
      </section>

      {promo && (
        <section>
          <h2 className="mb-3 text-[26px] font-extrabold text-ink">Как это работает</h2>
          <div className="relative overflow-hidden rounded-[28px] bg-forest p-6 text-white">
            <button
              onClick={() => { localStorage.setItem('otclick-promo', 'off'); setPromo(false); }}
              aria-label="Скрыть"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-forest"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="pointer-events-none absolute -right-8 -top-8 opacity-90"><Logo size={130} tone="dark" /></div>
            <p className="poster relative mt-24 text-[34px] text-lime">Заявка → работник → отчёт → оценка</p>
            <button onClick={showHelp} className="relative mt-5 inline-flex h-11 items-center gap-1.5 rounded-full bg-lime px-5 font-semibold text-forest">
              Подробнее <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Pill({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn('h-12 shrink-0 rounded-full px-5 text-[16px] font-semibold text-forest transition', active ? 'bg-lime hover:brightness-95' : 'bg-ice hover:bg-slate-200')}
    >
      {children}
    </button>
  );
}

function SummaryCard({
  icon,
  title,
  value,
  note,
  hidden,
  tone,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  value: number;
  note: string;
  hidden: boolean;
  tone?: 'lime' | 'dark';
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-[196px] w-[230px] shrink-0 snap-start flex-col justify-between rounded-[28px] p-5 text-left transition active:scale-[0.99]',
        tone === 'lime' && 'bg-lime text-forest',
        tone === 'dark' && 'bg-forest text-white',
        !tone && 'bg-ice text-ink',
      )}
    >
      <span className="flex items-center gap-3">
        <span
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-full [&_svg]:h-6 [&_svg]:w-6',
            tone === 'lime' && 'bg-white/70 text-forest',
            tone === 'dark' && 'bg-lime text-forest',
            !tone && 'bg-white text-forest',
          )}
        >
          {icon}
        </span>
        <span className="text-xl font-bold">{title}</span>
      </span>
      <span>
        <span className="block font-display text-[44px] font-extrabold leading-none">{hidden ? '••' : value}</span>
        <span className={cn('mt-1 block text-sm', tone === 'dark' ? 'text-white/70' : 'text-current opacity-70')}>{note}</span>
      </span>
    </button>
  );
}
