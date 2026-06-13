// frontend/src/components/Layout.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, FileText, Calendar, LogOut, RefreshCw } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',    Icon: LayoutDashboard },
  { to: '/corsi',      label: 'Corsi',         Icon: BookOpen },
  { to: '/fatture',    label: 'Fatture',       Icon: FileText },
  { to: '/calendario', label: 'Calendario',    Icon: Calendar },
];

export default function Layout({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [syncMsg, setSyncMsg] = useState(null);

  const logout = useMutation({
    mutationFn: api.auth.logout,
    onSuccess: () => { qc.clear(); navigate('/'); },
  });

  const sync = useMutation({
    mutationFn: api.calendar.sync,
    onSuccess: (data) => {
      setSyncMsg(`✓ ${data.sincronizzati} eventi sincronizzati`);
      qc.invalidateQueries({ queryKey: ['eventi'] });
      setTimeout(() => setSyncMsg(null), 3000);
    },
    onError: (err) => {
      setSyncMsg(`Errore: ${err.message}`);
      setTimeout(() => setSyncMsg(null), 4000);
    },
  });

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col bg-gray-900 border-r border-gray-800">
        {/* Brand */}
        <div className="px-4 py-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold">RC</div>
            <div>
              <div className="text-sm font-medium text-gray-100">Rendicontazione</div>
              <div className="text-xs text-gray-500">Corsi & Fatturazione</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 pb-4 space-y-2 border-t border-gray-800 pt-3">
          {syncMsg && (
            <div className="text-xs px-3 py-1.5 bg-gray-800 rounded-lg text-gray-300 text-center">{syncMsg}</div>
          )}
          <button
            className="btn w-full justify-center text-xs"
            onClick={() => sync.mutate()}
            disabled={sync.isPending}
          >
            <RefreshCw size={13} className={sync.isPending ? 'animate-spin' : ''} />
            {sync.isPending ? 'Sincronizzando...' : 'Sync Google Cal'}
          </button>

          {/* User */}
          {user && (
            <div className="flex items-center gap-2 px-2 py-1.5">
              {user.picture
                ? <img src={user.picture} alt="" className="w-6 h-6 rounded-full" />
                : <div className="w-6 h-6 rounded-full bg-blue-800 text-blue-200 flex items-center justify-center text-xs">{user.name[0]}</div>
              }
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-300 truncate">{user.name}</div>
              </div>
              <button
                onClick={() => logout.mutate()}
                className="text-gray-500 hover:text-gray-300"
                title="Logout"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
