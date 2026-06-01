import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { Analytics } from './pages/Analytics';
import { Knowledge } from './pages/Knowledge';
import { Login } from './pages/Login';
import { Tickets } from './pages/Tickets';
import { VoiceConsole } from './pages/VoiceConsole';
import { logout } from './services/api';

export function App() {
  const storedUser = useMemo(() => {
    if (!localStorage.getItem('voicebot_token')) return null;
    try {
      return JSON.parse(localStorage.getItem('voicebot_user'));
    } catch {
      return null;
    }
  }, []);
  const [user, setUser] = useState(storedUser);
  const [view, setView] = useState('console');
  const [conversationKey, setConversationKey] = useState(0);

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener('voicebot:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('voicebot:unauthorized', handleUnauthorized);
  }, []);

  if (!user) return <Login onLogin={setUser} />;

  function handleLogout() {
    logout();
    setUser(null);
  }

  function handleNewConversation() {
    setConversationKey((key) => key + 1);
    setView('console');
  }

  return (
    <AppShell view={view} setView={setView} onLogout={handleLogout} onNewConversation={handleNewConversation}>
      {view === 'console' && <VoiceConsole key={conversationKey} />}
      {view === 'analytics' && <Analytics />}
      {view === 'tickets' && <Tickets />}
      {view === 'knowledge' && <Knowledge />}
    </AppShell>
  );
}
