import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ClipboardList,
  Download,
  HardHat,
  Lock,
  MapPin,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Star,
  Wrench,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { backend, isSupabaseConfigured } from '../lib/api';
import { DEMO_ACCOUNTS, ROLE_LABEL } from '../lib/constants';
import type { Role } from '../lib/types';
import { cn, errorMessage } from '../lib/utils';
import { Logo } from '../components/Logo';
import { Modal } from '../components/ui';
import { IS_DESKTOP_APP } from '../lib/device';

const REPO = 'https://github.com/devilzakastreetz/Otclick';
const DOWNLOADS = [
  { icon: <Smartphone className="h-5 w-5" />, title: 'Android', note: 'Установить APK', href: `${REPO}/releases/latest/download/Otclick.apk` },
  { icon: <Apple className="h-5 w-5" />, title: 'iPhone', note: 'Safari → «На экран Домой»', href: 'https://devilzakastreetz.github.io/Otclick/' },
  { icon: <Monitor className="h-5 w-5" />, title: 'Компьютер', note: 'Админ-панель для Windows', href: `${REPO}/releases/latest/download/Otclick-Admin-Setup.exe` },
];

const ROLE_ICON: Record<Role, ReactNode> = {
  user: <ClipboardList className="h-5 w-5" />,
  staff: <HardHat className="h-5 w-5" />,
  admin: <ShieldCheck className="h-5 w-5" />,
};

/* ------------------------------ Иллюстрации ------------------------------ */
function Bubble({ className, children, r = '0deg', delay = '0s', dark }: { className?: string; children: ReactNode; r?: string; delay?: string; dark?: boolean }) {
  return (
    <div
      className={cn('float absolute flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold shadow-[0_10px_30px_rgba(22,51,0,0.18)]', dark ? 'bg-forest text-white' : 'bg-white text-ink', className)}
      style={{ ['--r' as string]: r, animationDelay: delay, transform: `rotate(${r})` }}
    >
      {children}
    </div>
  );
}

function Scene({ step }: { step: number }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]">
      {/* Большой «шар» бренда */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_30%_25%,#c8f5a6_0%,#9fe870_38%,#4f9a1f_78%,#163300_100%)] shadow-[inset_-18px_-24px_50px_rgba(22,51,0,0.45),0_30px_60px_rgba(22,51,0,0.25)]" />
      <div className="absolute inset-[12%] flex items-center justify-center">
        <Logo size={110} tone="mark" />
      </div>

      {step === 0 && (
        <>
          <Bubble className="left-0 top-[10%]" r="-6deg"><Camera className="h-4 w-4 text-forest" /> Фото неполадки</Bubble>
          <Bubble className="right-0 top-[62%]" r="5deg" delay="-1.5s"><MapPin className="h-4 w-4 text-pink-500" /> Аудитория 305</Bubble>
          <Bubble className="bottom-0 left-[4%] " dark r="-3deg" delay="-3s"><Check className="h-4 w-4 text-lime" /> Заявка отправлена</Bubble>
        </>
      )}
      {step === 1 && (
        <>
          <Bubble className="left-0 top-[10%]" r="-5deg"><span className="h-2.5 w-2.5 rounded-full bg-lime ring-2 ring-forest" /> Принята в работу</Bubble>
          <Bubble className="right-0 top-[62%]" r="6deg" delay="-2s"><Wrench className="h-4 w-4 text-forest" /> Кан Артур чинит</Bubble>
          <Bubble className="bottom-0 left-[4%] " dark r="-2deg" delay="-3.5s">Отчёт · фото «после»</Bubble>
        </>
      )}
      {step === 2 && (
        <>
          <Bubble className="left-[2%] top-[12%] " dark r="-6deg">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-lime text-lime" />)}
          </Bubble>
          <Bubble className="right-0 top-[62%]" r="5deg" delay="-1.8s">«Починили за сутки!»</Bubble>
          <Bubble className="bottom-0 left-[4%]" r="-3deg" delay="-3s"><Check className="h-4 w-4 text-forest" /> Заявка закрыта</Bubble>
        </>
      )}
    </div>
  );
}

const STORIES = [
  'Один клик — и неполадка уже у админа',
  'Следи за статусом в реальном времени',
  'Оцени работу на пять звёзд',
];

/* --------------------------------- Экран --------------------------------- */
export function Login() {
  const { signIn, demoLogin, authError } = useAuth();
  const toast = useToast();
  const [view, setView] = useState<'intro' | 'form'>(IS_DESKTOP_APP ? 'form' : 'intro');
  const [step, setStep] = useState(0);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(authError ?? '');
  const [downloads, setDownloads] = useState(false);
  const [about, setAbout] = useState(false);
  const canDownload = !IS_DESKTOP_APP && !Capacitor.isNativePlatform();

  useEffect(() => {
    if (authError) {
      setError(authError);
      setView('form');
    }
  }, [authError]);

  useEffect(() => {
    if (view !== 'intro') return;
    const id = setTimeout(() => setStep((s) => (s + 1) % STORIES.length), 4200);
    return () => clearTimeout(id);
  }, [view, step]);

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void run('form', () => signIn(login, password));
  }

  const form = (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-ink">Логин</span>
        <input
          className="h-14 w-full rounded-2xl border-2 border-slate-200 bg-white px-5 text-[17px] font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-forest"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
          placeholder={IS_DESKTOP_APP ? "логин администратора" : "например, oraz"}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-ink">Пароль</span>
        <input
          className="h-14 w-full rounded-2xl border-2 border-slate-200 bg-white px-5 text-[17px] font-medium tracking-[0.3em] text-ink outline-none transition placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:border-forest"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="4 цифры"
        />
      </label>
      {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
      <button
        type="submit"
        disabled={busy === 'form'}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-lime text-[17px] font-semibold text-forest transition hover:brightness-95 active:scale-[0.99] disabled:opacity-60"
      >
        {busy === 'form' ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-forest border-t-transparent" /> : null}
        Войти
      </button>
      <p className="text-center text-sm text-slate-500">{IS_DESKTOP_APP ? "Вход только для администратора" : "Логин и пароль выдаёт администратор"}</p>

      {!isSupabaseConfigured && (
        <div className="space-y-2 pt-2">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Демо-вход</p>
          {DEMO_ACCOUNTS.filter((a) => (IS_DESKTOP_APP ? a.role === 'admin' : a.role !== 'admin')).map((a) => (
            <button
              key={a.role}
              type="button"
              onClick={() => void run(a.role, () => demoLogin(a.role))}
              className="flex w-full items-center gap-3 rounded-2xl bg-ice px-4 py-3 text-left transition hover:bg-slate-100"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-forest">{ROLE_ICON[a.role]}</span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">{ROLE_LABEL[a.role]}</span>
                <span className="block text-xs text-slate-500">{a.name}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          ))}
          {backend.resetDemo && (
            <button type="button" onClick={() => { backend.resetDemo?.(); toast('Демо-данные восстановлены'); }} className="mx-auto flex items-center gap-1 text-xs font-semibold text-slate-500">
              <RotateCcw className="h-3.5 w-3.5" /> Сбросить демо-данные
            </button>
          )}
        </div>
      )}
    </form>
  );

  /* ---------------------- Приложение для компьютера ---------------------- */
  if (IS_DESKTOP_APP) {
    return (
      <div className="grid min-h-dvh grid-cols-[1.1fr_1fr] bg-white">
        <div className="relative flex flex-col justify-between overflow-hidden bg-lime p-12">
          <div className="flex items-center gap-3">
            <Logo size={48} tone="dark" />
            <span className="font-display text-2xl font-extrabold text-forest">Otclick</span>
          </div>
          <div>
            <p className="poster text-[76px] text-forest">Админ-<br />панель</p>
            <p className="mt-6 max-w-md text-lg font-medium text-forest/80">
              Принимайте заявки студентов, назначайте работников и проверяйте отчёты — всё в одном окне.
            </p>
          </div>
          <div className="flex gap-3 text-sm font-semibold text-forest">
            {['Заявка', 'Работник', 'Отчёт', 'Оценка'].map((s, i) => (
              <span key={s} className="rounded-full bg-white/60 px-4 py-2">{i + 1}. {s}</span>
            ))}
          </div>
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-forest/10" />
        </div>
        <div className="flex items-center justify-center px-10">
          <div className="w-full max-w-sm">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-lime">
              <Lock className="h-3.5 w-3.5" /> Приватный доступ
            </span>
            <h1 className="poster text-[44px] text-ink">Вход<br />администратора</h1>
            <p className="mb-8 mt-3 text-slate-500">Только для администратора и только на этом компьютере.</p>
            {form}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- Телефон ------------------------------- */
  return (
    <div className="min-h-dvh bg-white">
      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)]">
        {view === 'intro' ? (
          <>
            {/* Полоски-истории */}
            <div className="flex gap-1.5">
              {STORIES.map((_, i) => (
                <button key={i} onClick={() => setStep(i)} aria-label={`История ${i + 1}`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <span className={cn('block h-full rounded-full bg-forest', i < step && 'w-full', i > step && 'w-0', i === step && 'story-fill')} key={`${i}-${step}`} />
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Logo size={32} />
              <span className="font-display text-lg font-extrabold text-forest">Otclick</span>
            </div>

            <div className="flex flex-1 flex-col justify-center py-4">
              <Scene step={step} />
              <h1 key={step} className="poster sheet-in mt-6 text-center text-[42px] text-ink sm:text-[46px]">{STORIES[step]}</h1>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setView('form')} className="h-14 rounded-full bg-lime text-[17px] font-semibold text-forest transition hover:brightness-95 active:scale-[0.98]">
                  Войти
                </button>
                <button onClick={() => setAbout(true)} className="h-14 rounded-full bg-lime text-[17px] font-semibold text-forest transition hover:brightness-95 active:scale-[0.98]">
                  Как это работает
                </button>
              </div>
              {canDownload && (
                <button onClick={() => setDownloads(true)} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-[17px] font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]">
                  <Download className="h-5 w-5" /> Скачать приложение
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => { setView('intro'); setError(''); }} aria-label="Назад" className="flex h-12 w-12 items-center justify-center rounded-full bg-ice text-forest transition hover:bg-slate-100">
              <ArrowLeft className="h-6 w-6" />
            </button>
            <div className="mt-8">
              <Logo size={56} />
              <h1 className="poster mt-6 text-[52px] text-ink">Вход<br />в Otclick</h1>
              <p className="mt-3 text-slate-500">Войдите, чтобы сообщить о неполадке или посмотреть свои задачи.</p>
            </div>
            <div className="mt-8">{form}</div>
          </>
        )}
      </div>

      <Modal open={downloads} onClose={() => setDownloads(false)} title="Скачать Otclick">
        <div className="space-y-2.5">
          {DOWNLOADS.map((d) => (
            <a key={d.title} href={d.href} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl bg-ice p-4 transition hover:bg-slate-100">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-forest">{d.icon}</span>
              <span className="flex-1">
                <span className="block font-semibold text-ink">{d.title}</span>
                <span className="block text-sm text-slate-500">{d.note}</span>
              </span>
              <ArrowRight className="h-5 w-5 text-slate-400" />
            </a>
          ))}
        </div>
      </Modal>
      <Modal open={about} onClose={() => setAbout(false)} title="Как работает Otclick">
        <HowItWorks />
      </Modal>
    </div>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: <Camera className="h-5 w-5" />, title: 'Студент сообщает', text: 'Фото, место и описание неполадки — заявка уходит администратору.' },
    { icon: <ShieldCheck className="h-5 w-5" />, title: 'Админ распределяет', text: 'Проверяет заявку, ставит приоритет и срок, назначает работника.' },
    { icon: <Wrench className="h-5 w-5" />, title: 'Работник устраняет', text: 'Принимает задачу, чинит и отправляет отчёт с фото «после».' },
    { icon: <Check className="h-5 w-5" />, title: 'Статус в реальном времени', text: 'Каждый шаг виден автору заявки, приходят уведомления.' },
    { icon: <Star className="h-5 w-5" />, title: 'Оценка в 5 звёзд', text: 'Студент оценивает результат или возвращает на доработку.' },
  ];
  return (
    <ol className="relative space-y-5">
      <span className="absolute bottom-4 left-[19px] top-4 w-0.5 bg-slate-200" />
      {steps.map((s) => (
        <li key={s.title} className="relative flex gap-4">
          <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime text-forest">{s.icon}</span>
          <span>
            <span className="block font-semibold text-ink">{s.title}</span>
            <span className="block text-sm text-slate-500">{s.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
