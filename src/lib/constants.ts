import type { Priority, Role, Status, TicketType } from './types';

export const APP_NAME = 'Otclick';
export const UNIVERSITY = 'Сервис заявок университета';
/** Домен логинов: «bogdan» → bogdan@otclick.kz */
export const LOGIN_DOMAIN = 'otclick.kz';

export const CATEGORIES = [
  'Учебный процесс',
  'Аудитории и оборудование',
  'IT и цифровые сервисы',
  'Инфраструктура и ремонт',
  'Кампус и благоустройство',
  'Безопасность',
  'Столовая и общежития',
] as const;

export const PROBLEM_FLOW: Status[] = [
  'Новая',
  'На рассмотрении',
  'Назначен исполнитель',
  'Принята в работу',
  'На проверке',
  'Выполнена',
  'Закрыта',
];

export const KAIZEN_FLOW: Status[] = [
  'Новая',
  'На рассмотрении',
  'Одобрено',
  'Запланировано',
  'На этапе внедрения',
  'На проверке',
  'Внедрено',
  'Закрыта',
];

export const ALL_STATUSES: Status[] = [
  'Новая',
  'На рассмотрении',
  'Назначен исполнитель',
  'Принята в работу',
  'Одобрено',
  'Отклонено',
  'Запланировано',
  'На этапе внедрения',
  'На проверке',
  'Выполнена',
  'Внедрено',
  'Закрыта',
  'Возвращена на доработку',
];

/** Статусы, в которых работа завершена (для расчёта просрочки) */
export const DONE_STATUSES: Status[] = ['Выполнена', 'Внедрено', 'Закрыта', 'Отклонено'];

/** Регламент переходов — зеркало таблицы public.workflow_transitions */
export const TRANSITIONS: { type: TicketType; from: Status; to: Status; role: Role }[] = [
  { type: 'problem', from: 'Новая', to: 'На рассмотрении', role: 'admin' },
  { type: 'problem', from: 'Новая', to: 'Назначен исполнитель', role: 'admin' },
  { type: 'problem', from: 'На рассмотрении', to: 'Назначен исполнитель', role: 'admin' },
  { type: 'problem', from: 'На проверке', to: 'Выполнена', role: 'admin' },
  { type: 'problem', from: 'На проверке', to: 'Возвращена на доработку', role: 'admin' },
  { type: 'problem', from: 'Возвращена на доработку', to: 'Назначен исполнитель', role: 'admin' },
  { type: 'problem', from: 'Выполнена', to: 'Закрыта', role: 'admin' },
  { type: 'problem', from: 'Назначен исполнитель', to: 'Принята в работу', role: 'staff' },
  { type: 'problem', from: 'Принята в работу', to: 'На проверке', role: 'staff' },
  { type: 'problem', from: 'Возвращена на доработку', to: 'Принята в работу', role: 'staff' },
  { type: 'problem', from: 'Возвращена на доработку', to: 'На проверке', role: 'staff' },
  { type: 'problem', from: 'Выполнена', to: 'Закрыта', role: 'user' },
  { type: 'problem', from: 'Выполнена', to: 'Возвращена на доработку', role: 'user' },
  { type: 'kaizen', from: 'Новая', to: 'На рассмотрении', role: 'admin' },
  { type: 'kaizen', from: 'Новая', to: 'Одобрено', role: 'admin' },
  { type: 'kaizen', from: 'Новая', to: 'Отклонено', role: 'admin' },
  { type: 'kaizen', from: 'На рассмотрении', to: 'Одобрено', role: 'admin' },
  { type: 'kaizen', from: 'На рассмотрении', to: 'Отклонено', role: 'admin' },
  { type: 'kaizen', from: 'Одобрено', to: 'Запланировано', role: 'admin' },
  { type: 'kaizen', from: 'На проверке', to: 'Внедрено', role: 'admin' },
  { type: 'kaizen', from: 'На проверке', to: 'Возвращена на доработку', role: 'admin' },
  { type: 'kaizen', from: 'Возвращена на доработку', to: 'Запланировано', role: 'admin' },
  { type: 'kaizen', from: 'Внедрено', to: 'Закрыта', role: 'admin' },
  { type: 'kaizen', from: 'Одобрено', to: 'Запланировано', role: 'staff' },
  { type: 'kaizen', from: 'Запланировано', to: 'На этапе внедрения', role: 'staff' },
  { type: 'kaizen', from: 'На этапе внедрения', to: 'На проверке', role: 'staff' },
  { type: 'kaizen', from: 'Возвращена на доработку', to: 'На этапе внедрения', role: 'staff' },
  { type: 'kaizen', from: 'Возвращена на доработку', to: 'На проверке', role: 'staff' },
  { type: 'kaizen', from: 'Внедрено', to: 'Закрыта', role: 'user' },
  { type: 'kaizen', from: 'Внедрено', to: 'Возвращена на доработку', role: 'user' },
];

export const STATUS_STYLE: Record<Status, string> = {
  'Новая': 'bg-pink-100 text-pink-700',
  'На рассмотрении': 'bg-amber-100 text-amber-800',
  'Назначен исполнитель': 'bg-violet-100 text-violet-700',
  'Принята в работу': 'bg-sky-100 text-forest',
  'Одобрено': 'bg-sky-100 text-forest',
  'Отклонено': 'bg-rose-100 text-rose-700',
  'Запланировано': 'bg-violet-100 text-violet-700',
  'На этапе внедрения': 'bg-sky-100 text-forest',
  'На проверке': 'bg-forest text-lime',
  'Выполнена': 'bg-lime text-forest',
  'Внедрено': 'bg-lime text-forest',
  'Закрыта': 'bg-slate-100 text-slate-600',
  'Возвращена на доработку': 'bg-rose-100 text-rose-700',
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критический',
};

export const PRIORITY_STYLE: Record<Priority, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-sky-100 text-forest',
  high: 'bg-pink-100 text-pink-700',
  critical: 'bg-rose-600 text-white',
};

export const ROLE_LABEL: Record<Role, string> = {
  user: 'Пользователь',
  staff: 'Работник',
  admin: 'Администратор',
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  user: 'Студент · подаёт заявки',
  staff: 'Работник · устраняет неполадки',
  admin: 'Администратор · распределяет заявки',
};

export const TYPE_LABEL: Record<TicketType, string> = {
  problem: 'Проблема',
  kaizen: 'Идея улучшения',
};

export const DEMO_PASSWORD = '0000';

export const DEMO_ACCOUNTS: { role: Role; email: string; name: string; hint: string }[] = [
  { role: 'user', email: 'oraz@otclick.kz', name: 'Жанатай Ораз', hint: 'Студент' },
  { role: 'staff', email: 'artur@otclick.kz', name: 'Кан Артур', hint: 'Техслужба' },
  { role: 'admin', email: 'bogdan@otclick.kz', name: 'Амиров Богдан', hint: 'Администратор' },
];

/** Текст для экрана: в интерфейсе исполнитель называется «работник» */
export const wording = (s: string | null | undefined) =>
  (s ?? '').replace(/Назначен исполнитель/g, 'Назначен работник').replace(/Исполнитель:/g, 'Работник:');
