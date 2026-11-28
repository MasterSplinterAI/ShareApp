import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { MarketingNav } from '../components/marketing/MarketingNav';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Button } from '../components/ui/button';
import { useTranslation } from '../lib/i18n/I18nProvider';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '../lib/supportEmail';
import { isNativeApp, clearIosNativeAuth } from '../lib/nativePlatform';
import V2AppShell from './components/V2AppShell';
import LaliaSupportLauncher from './components/LaliaSupportLauncher';
import { v2Auth } from '../services/apiV2';

export default function V2Layout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('v2_token') : null;
  const isPublicAuth =
    location.pathname === '/v2/login' ||
    location.pathname === '/v2/signup' ||
    location.pathname === '/v2/reset-password';
  const [me, setMe] = useState(null);

  useEffect(() => {
    if (!token) {
      setMe(null);
      return;
    }
    v2Auth
      .me()
      .then(setMe)
      .catch(() => setMe(null));
  }, [token]);

  const logout = () => {
    localStorage.removeItem('v2_token');
    clearIosNativeAuth();
    navigate('/v2/login', { replace: true });
  };

  if (isPublicAuth) {
    const native = isNativeApp();
    return (
      <div className="min-h-screen bg-background text-foreground">
        {native ? (
          <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 pt-[var(--safe-top)] backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
              <span className="flex items-center gap-2 text-sm font-semibold tracking-tight">
                <LayoutDashboard className="h-5 w-5 text-primary" />
                Lalia
              </span>
              <div className="flex items-center gap-2">
                <LanguageSwitcher />
                {location.pathname !== '/v2/login' && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/v2/login">{t('nav.signIn')}</Link>
                  </Button>
                )}
                {location.pathname !== '/v2/signup' && (
                  <Button size="sm" asChild>
                    <Link to="/v2/signup">{t('nav.startFree')}</Link>
                  </Button>
                )}
              </div>
            </div>
          </header>
        ) : (
          <MarketingNav />
        )}
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Outlet />
        </main>
        <footer className="px-4 pb-12 text-center text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/privacy" className="underline underline-offset-4 hover:text-foreground">
              Privacy
            </Link>
            <Link to="/terms" className="underline underline-offset-4 hover:text-foreground">
              Terms
            </Link>
            <a href={SUPPORT_MAILTO} className="underline underline-offset-4 hover:text-foreground">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </footer>
        <LaliaSupportLauncher audience="public" />
      </div>
    );
  }

  if (token) {
    const isAdminArea = location.pathname.startsWith('/v2/app/admin');
    if (isAdminArea) {
      return <Outlet context={{ me, onLogout: logout }} />;
    }
    return <V2AppShell me={me} onLogout={logout} />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 pt-[var(--safe-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <LayoutDashboard className="h-5 w-5 text-primary" />
            Lalia
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/v2/login">{t('nav.signIn')}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/v2/signup">{t('nav.startFree')}</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <LaliaSupportLauncher audience="public" />
    </div>
  );
}
