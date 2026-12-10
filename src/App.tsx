import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import { Login } from './pages/Login';
import { MobileApp } from './mobile/MobileApp';
import { AdminDesktop } from './desktop/AdminDesktop';
import { Logo } from './components/Logo';
import { IS_DESKTOP_APP } from './lib/device';

/** Заставка: ярко-зелёный экран со знаком Otclick */
function Splash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-lime">
      <div className="splash-pop">
        <Logo size={120} tone="mark" />
      </div>
      <p className="poster mt-4 text-[34px] text-forest">Otclick</p>
    </div>
  );
}

function Workspace() {
  const { loading } = useData();
  if (loading) return <Splash />;
  // Компьютер — только приватная админ-панель; телефон — студенты и работники
  return IS_DESKTOP_APP ? <AdminDesktop /> : <MobileApp />;
}

function Gate() {
  const { profile, loading } = useAuth();
  if (loading) return <Splash />;
  if (!profile) return <Login />;
  return (
    <DataProvider key={profile.id}>
      <Workspace />
    </DataProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </ToastProvider>
  );
}
