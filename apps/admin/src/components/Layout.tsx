import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/profile', label: 'Profile' },
  { to: '/skills', label: 'Skills' },
  { to: '/experience', label: 'Experience' },
  { to: '/projects', label: 'Projects' },
  { to: '/education', label: 'Education' },
  { to: '/audit-logs', label: 'Audit Logs' },
  { to: '/analytics', label: 'Analytics' },
];

export function Layout() {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-[color:var(--color-brand-dark)] text-white">
        <div className="px-5 py-6 text-lg font-semibold">Portfolio CMS</div>
        <nav className="flex flex-col gap-1 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded px-3 py-2 text-sm ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={logout}
          className="mx-2 mt-6 rounded px-3 py-2 text-left text-sm text-white/70 hover:bg-white/10"
        >
          Log out
        </button>
      </aside>
      <main className="flex-1 bg-[#f7f5f2] p-8">
        <Outlet />
      </main>
    </div>
  );
}
