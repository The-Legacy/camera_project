import { NavLink, Outlet } from 'react-router-dom';
import {
  AnalyticsIcon,
  BirdsIcon,
  DashboardIcon,
  EditingIcon,
  PhotosIcon,
  SettingsIcon,
  TripsIcon,
} from '@/components/icons';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/photos', label: 'Photos', icon: PhotosIcon, end: false },
  { to: '/trips', label: 'Trips', icon: TripsIcon, end: false },
  { to: '/birds', label: 'Birds', icon: BirdsIcon, end: false },
  { to: '/editing', label: 'Editing Guide', icon: EditingIcon, end: false },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon, end: false },
];

const navLinkClasses = (isActive: boolean) =>
  [
    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium no-underline transition-colors',
    isActive
      ? 'bg-accent/10 text-accent dark:bg-accent-dark/15 dark:text-accent-dark'
      : 'text-muted hover:bg-surface hover:text-ink dark:text-muted-dark dark:hover:bg-surface-dark dark:hover:text-ink-dark',
  ].join(' ');

export function Layout() {
  return (
    <div className="grid h-screen grid-cols-[212px_1fr]">
      <aside className="flex flex-col border-r border-border bg-sunken p-3 dark:border-border-dark dark:bg-sunken-dark">
        <div className="flex items-baseline gap-1.5 px-2.5 pb-5 pt-1.5">
          <span className="text-accent dark:text-accent-dark text-[15px]">◈</span>
          <span className="text-[13.5px] font-semibold leading-tight tracking-tight">Photography Companion</span>
        </div>

        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => navLinkClasses(isActive)}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-3">
          <NavLink to="/settings" className={({ isActive }) => navLinkClasses(isActive)}>
            <SettingsIcon />
            Settings
          </NavLink>
        </div>
      </aside>

      <main className="min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
