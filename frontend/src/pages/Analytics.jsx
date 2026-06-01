import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Languages,
  Radio,
  ShieldAlert,
  SmilePlus,
  Users,
  Workflow,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAnalytics } from '../services/api';

const colors = ['#79a8ff', '#5ff0c8', '#ffd37a', '#ff8d72', '#c49cff', '#f78fb3'];

export function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAnalytics().then(setData).catch(() => setData(null));
    const timer = setInterval(() => getAnalytics().then(setData).catch(() => {}), 8000);
    return () => clearInterval(timer);
  }, []);

  const emotion = mapChart(data?.emotion_analytics);
  const languages = mapChart(data?.language_usage);
  const issues = mapChart(data?.common_issues);
  const recent = data?.recent || [];
  const trend = useMemo(() => buildTrend(recent), [recent]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#090a0d] px-4 py-5 text-white lg:px-6">
      <div className="mx-auto max-w-7xl">
        <section className="mb-5 overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm text-white/50">
                <Radio size={16} className="text-cyan" />
                Live support intelligence
              </div>
              <h1 className="text-2xl font-semibold tracking-tight md:text-4xl">Analytics cockpit</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/50">
                Monitor customer emotion, language demand, escalation pressure, and issue patterns from the support console.
              </p>
            </div>
            <div className="rounded-full border border-lime/20 bg-lime/10 px-3 py-1.5 text-xs font-medium text-lime">
              Auto-refreshing every 8s
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon={Activity} label="Conversations" value={data?.total_conversations ?? 0} detail="Recorded turns" />
            <Stat icon={Users} label="Active users" value={data?.active_users ?? 0} detail="Recent sessions" accent="#5ff0c8" />
            <Stat icon={SmilePlus} label="CSAT score" value={`${data?.csat ?? 0}%`} detail="Emotion adjusted" accent="#ffd37a" />
            <Stat icon={Workflow} label="Escalations" value={data?.escalations ?? 0} detail="Human handoffs" accent="#ff8d72" />
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
          <Panel title="Conversation Trend" icon={Activity} action="Last activity">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#79a8ff" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#79a8ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,.42)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,.42)" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="value" stroke="#79a8ff" strokeWidth={3} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>

          <Panel title="Emotion Mix" icon={ShieldAlert}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={emotion} dataKey="value" nameKey="name" innerRadius={72} outerRadius={104} paddingAngle={4}>
                  {emotion.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <Legend data={emotion} />
          </Panel>
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
          <Panel title="Language Demand" icon={Languages}>
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={languages}>
                <CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,.42)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,.42)" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" fill="#5ff0c8" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>

          <Panel title="Common Issues" icon={Workflow}>
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={issues} layout="vertical" margin={{ left: 8, right: 12 }}>
                <CartesianGrid stroke="rgba(255,255,255,.07)" horizontal={false} />
                <XAxis type="number" stroke="rgba(255,255,255,.42)" tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={140} stroke="rgba(255,255,255,.48)" tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" fill="#ffd37a" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </div>

        <section className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-cyan" />
              <h2 className="font-semibold">Live Operations Feed</h2>
            </div>
            <span className="text-xs text-white/40">{recent.length} recent events</span>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {recent.slice(0, 9).map((event, index) => (
              <article key={`${event.session_id || index}-${event.intent}`} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="capitalize text-sm font-medium text-white">{event.intent?.replaceAll('_', ' ') || 'Support event'}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-white/40">{event.language || 'unknown'}</p>
                  </div>
                  <span className="rounded-full border border-white/10 px-2 py-1 text-xs capitalize text-cyan">{event.emotion}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-white/50">
                  <span>Confidence {Math.round((event.confidence || 0) * 100)}%</span>
                  <ArrowUpRight size={15} />
                </div>
              </article>
            ))}
            {!recent.length && <p className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/50">No conversations yet. Try the console first.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, detail, accent = '#79a8ff' }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-white/40">{label}</p>
          <p className="mt-2 text-3xl font-semibold">{value}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10" style={{ color: accent, backgroundColor: `${accent}18` }}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-sm text-white/50">{detail}</p>
    </div>
  );
}

function Panel({ title, icon: Icon, action, children }) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={18} className="text-cyan" />
          <h2 className="font-semibold">{title}</h2>
        </div>
        {action && <span className="text-xs text-white/40">{action}</span>}
      </div>
      {children}
    </section>
  );
}

function Legend({ data }) {
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      {data.map((item, index) => (
        <div key={item.name} className="flex items-center justify-between rounded-xl bg-black/20 px-3 py-2 text-sm">
          <span className="flex items-center gap-2 text-white/60">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
            {item.name}
          </span>
          <span className="font-medium text-white">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#111318] px-3 py-2 text-sm shadow-xl">
      <p className="font-medium text-white">{label || payload[0].name}</p>
      <p className="mt-1 text-cyan">{payload[0].value}</p>
    </div>
  );
}

function mapChart(object = {}) {
  const entries = Object.entries(object);
  return entries.length ? entries.map(([name, value]) => ({ name: name.replaceAll('_', ' '), value })) : [{ name: 'No data', value: 1 }];
}

function buildTrend(events = []) {
  if (!events.length) {
    return ['1', '2', '3', '4', '5', '6'].map((name) => ({ name, value: 0 }));
  }
  const buckets = events.slice(0, 12).reverse().map((_, index) => ({
    name: `${index + 1}`,
    value: index + 1,
  }));
  return buckets;
}
