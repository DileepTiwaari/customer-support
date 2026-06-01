import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, Ticket as TicketIcon } from 'lucide-react';
import { getTickets } from '../services/api';

export function Tickets() {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    getTickets().then(setTickets).catch(() => setTickets([]));
  }, []);

  return (
    <section className="glass rounded-lg p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan/80">Human Handoff Queue</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">Smart Support Tickets</h2>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-cyan/10 text-cyan">
          <TicketIcon size={22} />
        </div>
      </div>
      <div className="grid gap-3">
        {tickets.map((ticket) => (
          <article key={ticket.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-white">{ticket.title}</h3>
                  <Badge value={ticket.priority} />
                  <Badge value={ticket.status} muted />
                </div>
                <p className="mt-2 max-w-3xl text-sm text-white/60">{ticket.description}</p>
              </div>
              <div className="text-right text-sm text-white/45">
                <p>{ticket.id}</p>
                <p>{new Date(ticket.created_at).toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/55">
              <span className="flex items-center gap-1 rounded-md bg-white/6 px-2 py-1"><AlertTriangle size={14} /> {ticket.emotion}</span>
              <span className="flex items-center gap-1 rounded-md bg-white/6 px-2 py-1"><Clock3 size={14} /> SLA monitored</span>
              <span className="flex items-center gap-1 rounded-md bg-white/6 px-2 py-1"><CheckCircle2 size={14} /> AI summary ready</span>
            </div>
          </article>
        ))}
        {!tickets.length && <p className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-white/50">No tickets yet. Technical tickets are created after the customer provides issue details.</p>}
      </div>
    </section>
  );
}

function Badge({ value, muted }) {
  const color = muted ? 'bg-white/8 text-white/55' : value === 'critical' ? 'bg-coral/15 text-coral' : value === 'high' ? 'bg-gold/15 text-gold' : 'bg-cyan/15 text-cyan';
  return <span className={`rounded-md px-2 py-1 text-xs uppercase tracking-[0.14em] ${color}`}>{value}</span>;
}
