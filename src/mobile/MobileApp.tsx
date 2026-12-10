import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  Bell,
  CircleHelp,
  ClipboardCheck,
  Eye,
  EyeOff,
  Home,
  Inbox,
  Layers,
  ListChecks,
  LogOut,
  Plus,
  RefreshCw,
  User,
  Wrench,
} from 'lucide-react';
import { useAuth, useMe } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { APP_NAME } from '../lib/constants';
import { backend } from '../lib/api';
import { cn, initials } from '../lib/utils';
import { TicketSheet } from '../components/TicketDetail';
import { Modal } from '../components/ui';
import { HowItWorks } from '../pages/Login';
import { UserHome } from './UserHome';
import { NewTicket } from './NewTicket';
import { MyTickets } from './MyTickets';
import { NotificationsPage } from './NotificationsPage';
import { ProfilePage } from './ProfilePage';
import { StaffTasks } from './StaffTasks';
import { AdminInbox, AdminReview, AdminAll } from './AdminMobile';

export type TabId = 'home' | 'mine' | 'new' | 'notifications' | 'profile' | 'tasks' | 'inbox' | 'review' | 'all';

interface MobileCtxValue {
  hidden: boolean;
  setTab: (t: TabId) => void;
  newType: 'problem' | 'kaizen';
  startNew: (type: 'problem' | 'kaizen') => void;
  showHelp: () => void;
}
const MobileCtx = createContext<MobileCtxValue>({ hidden: false, setTab: () => {}, newType: 'problem', startNew: () => {}, showHelp: () => {} });
export const useMobile = () => useContext(MobileCtx);

interface Tab {
  id: TabId;
  label: string;
  icon: ReactNode;
}

export function MobileApp() {
  const me = useMe();
  const { signOut } = useAuth();
  const data = useData();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [help, setHelp] = useState(false);
  const [newType, setNewType] = useState<'problem' | 'kaizen'>('problem');

  const tabs: Tab[] =
    me.role === 'user'
      ? [
          { id: 'home', label: 'Главная', icon: <Home /> },
          { id: 'mine', label: 'Заявки', icon: <ListChecks /> },
          { id: 'new', label: 'Сообщить', icon: <Plus /> },
          { id: 'notifications', label: 'Уведомления', icon: <Bell /> },
          { id: 'profile', label: 'Профиль', icon: <User /> },
        ]
      : me.role === 'staff'
        ? [
            { id: 'tasks', label: 'Задачи', icon: <Wrench /> },
            { id: 'notifications', label: 'Уведомления', icon: <Bell /> },
            { id: 'profile', label: 'Профиль', icon: <User /> },
          ]
        : [
            { id: 'inbox', label: 'Входящие', icon: <Inbox /> },
            { id: 'review', label: 'Проверка', icon: <ClipboardCheck /> },
            { id: 'all', label: 'Все', icon: <Layers /> },
            { id: 'notifications', label: 'Уведомления', icon: <Bell /> },
          ];
  const [tab, setTab] = useState<TabId>(tabs[0].id);

  const startNew = (type: 'problem' | 'kaizen') => {
    setNewType(type);
    setTab('new');
  };

  let page: ReactNode;
  switch (tab) {
    case 'home': page = <UserHome />; break;
    case 'mine': page = <MyTickets />; break;
    case 'new': page = <NewTicket key={newType} initialType={newType} onDone={() => setTab('mine')} />; break;
    case 'notifications': page = <NotificationsPage />; break;
    case 'profile': page = <ProfilePage />; break;
    case 'tasks': page = <StaffTasks />; break;
    case 'inbox': page = <AdminInbox />; break;
    case 'review': page = <AdminReview />; break;
    case 'all': page = <AdminAll />; break;
  }

  const activeTasks = data.tickets.filter((t) => t.assignee_id === me.id && ['Назначен исполнитель', 'Принята в работу', 'Возвращена на доработку'].includes(t.status)).length;

  return (
    <MobileCtx.Provider value={{ hidden, setTab, newType, startNew, showHelp: () => setHelp(true) }}>
      <div className="min-h-dvh bg-slate-100 sm:py-6">
        <div className="relative mx-auto min-h-dvh max-w-[480px] overflow-hidden bg-white sm:min-h-[calc(100dvh-3rem)] sm:rounded-[36px] sm:shadow-2xl sm:shadow-slate-300">
          {/* ---------- Шапка ---------- */}
          <header className="flex items-center justify-between px-5 pb-2 pt-[calc(env(safe-area-inset-top)+1rem)]">
            <button onClick={() => setMenu(true)} className="relative" aria-label="Меню">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-slate-200 bg-white font-display text-lg font-extrabold text-ink">
                {initials(me.full_name)}
              </span>
              {data.unread > 0 && <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full border-[3px] border-white bg-pink-500" />}
            </button>
            <div className="flex items-center gap-2">
              {me.role === 'user' ? (
                <button onClick={() => startNew('problem')} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-lime px-5 text-[16px] font-semibold text-forest transition hover:brightness-95">
                  <Plus className="h-5 w-5" /> Сообщить
                </button>
              ) : (
                <button onClick={() => setTab('tasks')} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-lime px-5 text-[16px] font-semibold text-forest transition hover:brightness-95">
                  <Wrench className="h-5 w-5" /> {activeTasks} в работе
                </button>
              )}
              <button
                onClick={() => setHidden((h) => !h)}
                aria-label={hidden ? 'Показать цифры' : 'Скрыть цифры'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-ice text-forest transition hover:bg-slate-200"
              >
                {hidden ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </header>

          <main key={tab} className="sheet-in px-5 pb-32 pt-3">{page}</main>

          {/* ---------- Нижняя навигация ---------- */}
          <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-slate-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:rounded-b-[36px]">
            <div className="flex">
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (t.id === 'new') setNewType('problem');
                      setTab(t.id);
                    }}
                    aria-label={t.label}
                    className={cn(
                      'relative flex h-[68px] flex-1 flex-col items-center justify-center gap-1 transition [&_svg]:h-[26px] [&_svg]:w-[26px] [&_svg]:stroke-[1.75]',
                      active ? 'text-forest' : 'text-slate-400 hover:text-slate-600',
                    )}
                  >
                    {t.id === 'new' ? (
                      <span className={cn('flex h-9 w-9 items-center justify-center rounded-full', active ? 'bg-forest text-lime' : 'bg-lime text-forest')}>{t.icon}</span>
                    ) : (
                      t.icon
                    )}
                    <span className={cn('text-[11px]', active ? 'font-bold' : 'font-medium')}>{t.label}</span>
                    {t.id === 'notifications' && data.unread > 0 && (
                      <span className="absolute left-1/2 top-2 ml-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                        {data.unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <TicketSheet />

          <Modal open={menu} onClose={() => setMenu(false)} title={me.full_name}>
            <div className="space-y-2">
              <MenuItem icon={<User />} label="Мой профиль" onClick={() => { setTab('profile'); setMenu(false); }} />
              <MenuItem icon={<RefreshCw />} label="Обновить данные" onClick={() => { void data.refresh(); setMenu(false); }} />
              <MenuItem icon={<CircleHelp />} label="Как работает Otclick" onClick={() => { setHelp(true); setMenu(false); }} />
              <MenuItem icon={<LogOut />} label="Выйти" danger onClick={() => void signOut()} />
              <p className="flex items-center justify-center gap-1.5 pt-2 text-center text-xs text-slate-400">
                <span className={cn('h-2 w-2 rounded-full', backend.mode !== 'supabase' || data.online ? 'bg-lime' : 'bg-amber-400')} />
                {APP_NAME} · {backend.mode === 'supabase' ? (data.online ? 'синхронизация включена' : 'подключение…') : 'демо-режим'}
              </p>
            </div>
          </Modal>
          <Modal open={help} onClose={() => setHelp(false)} title="Как работает Otclick">
            <HowItWorks />
          </Modal>
        </div>
      </div>
    </MobileCtx.Provider>
  );
}

function MenuItem({ icon, label, onClick, danger }: { icon: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl bg-ice px-4 py-4 text-left font-semibold transition hover:bg-slate-100 [&_svg]:h-5 [&_svg]:w-5',
        danger ? 'text-rose-600' : 'text-forest',
      )}
    >
      {icon}
      {label}
    </button>
  );
}
