import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Compass,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
      isActive
        ? 'bg-[#E8A855] text-[#0D0D0D]'
        : 'text-[#F4F3EF]/80 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen bg-[#F4F3EF] text-[#0D0D0D]">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0D0D0D]/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-white/15 bg-[#0D0D0D] p-6 text-[#F4F3EF] transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/15 pb-5">
            <Link
              to="/admin/tours"
              className="flex items-center gap-2.5 font-display text-base font-extrabold uppercase tracking-tight text-white"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#E8A855]" />
              <span>OJANA ADMIN</span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-white/70 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-6 space-y-2">
            <NavLink
              to="/admin/tours"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <Compass className="h-4 w-4" />
              <span>Manage Tours</span>
            </NavLink>

            <NavLink
              to="/admin/settings"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </NavLink>

            {/* Phase 4 Placeholder */}
            <div
              title="Coming in Phase 4"
              className="flex cursor-not-allowed items-center justify-between rounded-xl px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-white/35"
            >
              <span className="flex items-center gap-3">
                <BarChart3 className="h-4 w-4" />
                <span>Analytics</span>
              </span>
              <span className="rounded-full border border-white/15 px-2 py-0.5 text-[9px] text-white/40">
                SOON
              </span>
            </div>
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/15 pt-5">
          {admin && (
            <div className="px-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/45">
                Signed In
              </p>
              <p className="mt-0.5 truncate font-mono text-xs text-white/85">
                {admin.email}
              </p>
            </div>
          )}

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-white/20 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F3EF] transition-colors hover:border-[#E8A855] hover:text-[#E8A855]"
          >
            <span>View Live Site</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white/80 transition-colors hover:border-[#D96B43] hover:bg-[#D96B43]/15 hover:text-[#D96B43]"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-[#0D0D0D]/15 bg-white px-5 py-3.5 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#0D0D0D]/20 px-3 py-2 font-mono text-xs font-semibold uppercase"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <span className="font-display text-sm font-extrabold uppercase tracking-tight">
            OJANA ADMIN
          </span>
        </header>

        <main className="flex-1 p-6 sm:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
