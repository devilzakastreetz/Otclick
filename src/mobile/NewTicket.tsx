import { useState } from 'react';
import { Lightbulb, Send, Wrench } from 'lucide-react';
import { useData } from '../context/DataContext';
import { CATEGORIES } from '../lib/constants';
import type { TicketType } from '../lib/types';
import { cn } from '../lib/utils';
import { Button, Field, PhotoInput, inputCls } from '../components/ui';

export function NewTicket({ initialType, onDone }: { initialType: TicketType; onDone: () => void }) {
  const data = useData();
  const [type, setType] = useState<TicketType>(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [solution, setSolution] = useState('');
  const [effect, setEffect] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);

  const isProblem = type === 'problem';
  const missing: string[] = [];
  if (!title.trim()) missing.push('название');
  if (!category) missing.push('категорию');
  if (!description.trim()) missing.push('описание');
  if (isProblem) {
    if (!location.trim()) missing.push('место/аудиторию');
    if (!photo) missing.push('фото');
  } else {
    if (!solution.trim()) missing.push('способ решения');
    if (!effect.trim()) missing.push('ожидаемый эффект');
  }

  async function submit() {
    setTouched(true);
    if (missing.length) return;
    setBusy(true);
    const t = await data.createTicket({
      type,
      title,
      category,
      description,
      location: location || null,
      solution: solution || null,
      expected_effect: effect || null,
      photo_before_url: photo,
    });
    setBusy(false);
    if (t) {
      data.openTicket(t.id);
      onDone();
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="poster text-[40px] text-ink">{isProblem ? 'Сообщить о неполадке' : 'Идея улучшения'}</h1>
      <div className="grid grid-cols-2 gap-1 rounded-full bg-ice p-1">
        {([
          ['problem', 'Неполадка', <Wrench key="w" className="h-4 w-4" />],
          ['kaizen', 'Идея', <Lightbulb key="l" className="h-4 w-4" />],
        ] as const).map(([v, label, icon]) => (
          <button
            key={v}
            onClick={() => setType(v)}
            className={cn(
              'inline-flex h-11 items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-forest transition',
              type === v ? 'bg-white shadow-sm' : 'hover:bg-white/50',
            )}
          >
            {icon} {label}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-500">
        {isProblem
          ? 'Сфотографируйте неполадку и укажите место — администратор назначит работника и срок.'
          : 'Предложите небольшое улучшение для университета — маленькие шаги дают большой результат (Kaizen).'}
      </p>

      <Field label="Название" required>
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120}
          placeholder={isProblem ? 'Например: Не работает проектор в 305' : 'Например: QR-коды с расписанием на дверях'} />
      </Field>
      <Field label="Категория" required>
        <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">— выберите категорию —</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Описание" required>
        <textarea className={inputCls} rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder={isProblem ? 'Что случилось, как давно, кому мешает' : 'Какую проблему решает идея'} />
      </Field>
      <Field label="Место / аудитория" required={isProblem}>
        <input className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Главный корпус, аудитория 305" />
      </Field>
      {isProblem ? (
        <>
          <PhotoInput label="Фото проблемы" required value={photo} onUpload={async (f) => { const u = await data.uploadPhoto(f); if (u) setPhoto(u); }} />
          <Field label="Предлагаемый способ решения">
            <textarea className={inputCls} rows={2} value={solution} onChange={(e) => setSolution(e.target.value)} placeholder="Если знаете, как исправить" />
          </Field>
        </>
      ) : (
        <>
          <Field label="Способ решения" required>
            <textarea className={inputCls} rows={3} value={solution} onChange={(e) => setSolution(e.target.value)} placeholder="Что именно предлагаете сделать" />
          </Field>
          <Field label="Ожидаемый эффект" required>
            <textarea className={inputCls} rows={2} value={effect} onChange={(e) => setEffect(e.target.value)} placeholder="Экономия времени, денег, рост удобства…" />
          </Field>
          <PhotoInput label="Фото" value={photo} onUpload={async (f) => { const u = await data.uploadPhoto(f); if (u) setPhoto(u); }} />
        </>
      )}

      {touched && missing.length > 0 && (
        <p className="rounded-2xl bg-pink-50 px-4 py-3 text-sm font-medium text-pink-700">Заполните: {missing.join(', ')}.</p>
      )}

      <Button size="lg" className="w-full" loading={busy} icon={<Send className="h-5 w-5" />} onClick={submit}>
        Отправить {isProblem ? 'заявку' : 'предложение'}
      </Button>
    </div>
  );
}
