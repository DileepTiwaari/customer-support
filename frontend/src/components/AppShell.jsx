import { useMemo, useState } from 'react';
import {
  BarChart3,
  Database,
  Headphones,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';

const nav = [
  { id: 'console', label: 'Console', icon: MessageSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'tickets', label: 'Tickets', icon: Ticket },
  { id: 'knowledge', label: 'Knowledge', icon: Database },
];

const sessions = [
  { title: 'Refund escalation', detail: 'Payment deducted, refund needed' },
  { title: 'Delivery tracking', detail: 'Delayed shipment follow-up' },
  { title: 'Account recovery', detail: 'Password reset request' },
  { title: 'Payment failure', detail: 'UPI transaction issue' },
];

export function AppShell({ view, setView, children, onLogout, onNewConversation }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sessions;
    return sessions.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(query));
  }, [search]);

  function openView(id) {
    setView(id);
    setMobileOpen(false);
  }

  function startNewConversation() {
    onNewConversation();
    setMobileOpen(false);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#090a0d] text-white">
      <aside
        onClick={() => {
          if (!sidebarOpen) setSidebarOpen(true);
        }}
        className={`fixed inset-y-0 left-0 z-50 hidden border-r border-white/10 bg-[#080b10]/96 transition-[width] duration-300 lg:flex lg:flex-col ${
          sidebarOpen ? 'w-72' : 'w-16 cursor-pointer'
        }`}
      >
        <SidebarContent
          collapsed={!sidebarOpen}
          view={view}
          search={search}
          setSearch={setSearch}
          sessions={filteredSessions}
          setView={openView}
          onLogout={onLogout}
          onNewConversation={startNewConversation}
          onToggle={() => setSidebarOpen((value) => !value)}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden">
          <aside className="h-full w-[min(86vw,320px)] border-r border-white/10 bg-[#080b10]">
            <SidebarContent
              view={view}
              search={search}
              setSearch={setSearch}
              sessions={filteredSessions}
              setView={openView}
              onLogout={onLogout}
              onNewConversation={startNewConversation}
              onToggle={() => setMobileOpen(false)}
              mobile
            />
          </aside>
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/10"
            title="Close menu"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <section className={`min-h-screen transition-[padding] duration-300 ${sidebarOpen ? 'lg:pl-72' : 'lg:pl-16'}`}>
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed left-4 top-4 z-40 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-[#101318]/90 text-white/70 shadow-xl backdrop-blur lg:hidden"
          title="Open sidebar"
        >
          <Menu size={18} />
        </button>

        <main className="min-h-screen">{children}</main>
      </section>
    </div>
  );
}

function SidebarContent({
  collapsed = false,
  mobile = false,
  view,
  search,
  setSearch,
  sessions,
  setView,
  onLogout,
  onNewConversation,
  onToggle,
}) {
  return (
    <div className="flex h-full flex-col">
      <div className={`flex items-center gap-3 px-4 py-5 ${collapsed ? 'justify-center px-0' : ''}`}>
        <button
          onClick={() => (collapsed ? onToggle() : setView('console'))}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-ink"
          title="Auralis AI"
        >
          <Headphones size={19} />
        </button>
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold">Auralis AI</p>
              <p className="truncate text-xs text-white/40">Support operating system</p>
            </div>
            <button onClick={onToggle} className="grid h-9 w-9 place-items-center rounded-full text-white/50 hover:bg-white/5 hover:text-white">
              {mobile ? <X size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </>
        )}
      </div>

      <div className={`px-3 ${collapsed ? 'px-2' : ''}`}>
        <button
          onClick={onNewConversation}
          className={`mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white font-semibold text-ink transition hover:bg-white/90 ${
            collapsed ? 'px-0' : 'px-4'
          }`}
          title="New conversation"
        >
          <Plus size={16} />
          {!collapsed && <span>New conversation</span>}
        </button>

        {!collapsed && (
          <label className="mb-3 flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white/40">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent outline-none"
              placeholder="Search"
            />
          </label>
        )}
        {collapsed && (
          <button
            onClick={onToggle}
            className="mb-3 grid h-10 w-full place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white/50 transition hover:text-white"
            title="Search conversations"
          >
            <Search size={16} />
          </button>
        )}
      </div>

      <nav className={`space-y-1 px-3 ${collapsed ? 'px-2' : ''}`}>
        {nav.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex h-10 w-full items-center rounded-xl text-sm transition ${
                collapsed ? 'justify-center px-0' : 'gap-3 px-3'
              } ${active ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              title={item.label}
            >
              <Icon size={16} />
              {!collapsed && item.label}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mt-7 flex-1 overflow-y-auto px-3 thin-scrollbar">
          <p className="px-1 text-xs font-medium uppercase tracking-[0.18em] text-white/30">Recent work</p>
          <div className="mt-3 space-y-1">
            {sessions.map((session) => (
              <button
                key={session.title}
                onClick={() => setView('console')}
                className="w-full rounded-xl px-3 py-2 text-left transition hover:bg-white/5"
              >
                <span className="block truncate text-sm text-white/80">{session.title}</span>
                <span className="block truncate text-xs text-white/40">{session.detail}</span>
              </button>
            ))}
            {!sessions.length && <p className="px-3 py-2 text-sm text-white/40">No matching conversations.</p>}
          </div>
        </div>
      )}

      <div className={`mt-auto border-t border-white/10 p-3 ${collapsed ? 'px-2' : ''}`}>
        <button
          onClick={onToggle}
          className={`mb-1 flex h-10 w-full items-center rounded-xl text-sm text-white/60 transition hover:bg-white/5 hover:text-white ${
            collapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
          title={collapsed ? 'Open sidebar' : 'Close sidebar'}
        >
          <Settings size={16} />
          {!collapsed && (mobile ? 'Close menu' : 'Collapse sidebar')}
        </button>
        <button
          onClick={onLogout}
          className={`flex h-10 w-full items-center rounded-xl text-sm text-white/60 transition hover:bg-white/5 hover:text-white ${
            collapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
          title="Log out"
        >
          <LogOut size={16} />
          {!collapsed && 'Log out'}
        </button>
        {!collapsed && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-cyan/20 bg-cyan/10 px-3 py-2 text-xs text-cyan">
            <Sparkles size={14} />
            Live demo workspace
          </div>
        )}
      </div>
    </div>
  );
}
