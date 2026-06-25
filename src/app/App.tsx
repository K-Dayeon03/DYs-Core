import { useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Monitor, Tablet, Smartphone, RefreshCw, ExternalLink, Github,
  Terminal, Send, MapPin, Search, Activity, DollarSign, Zap,
  ArrowUpRight, Info, Star, BarChart2, CreditCard, Users, Home,
  Settings, Wifi, BatteryFull, TrendingUp, Plane, X, MoreHorizontal,
  Code2, Plus, Pencil, Globe, AlertCircle, Trash2, Check, Layers,
  User, Briefcase, Mail, Link2, GraduationCap, Building2
} from "lucide-react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

type Device = "phone" | "tablet" | "desktop";

interface Project {
  id: string;
  name: string;
  tagline: string;
  category: string;
  tech: string[];
  role: string;
  github: string;
  liveUrl: string;
  preferred: Device;
  color: string;
  hotspots: Hotspot[];
  logs: LogTemplate[];
  demoCredentials: { label: string; value: string }[];
}

interface LogTemplate {
  method: string;
  endpoint: string;
  status: number;
  time: number;
  response: string;
}

interface LogEntry extends LogTemplate {
  id: string;
}

interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  description: string;
}

interface AboutMe {
  name: string;
  title: string;
  bio: string;
  avatarUrl: string;
  location: string;
  availability: "open" | "busy" | "none";
  skills: string[];
  links: { label: string; url: string }[];
  experience: { company: string; role: string; period: string; desc: string }[];
  education: { school: string; degree: string; period: string }[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "all", label: "전체" },
  { id: "ai-ml", label: "AI / ML" },
  { id: "dashboard", label: "대시보드" },
  { id: "mobile", label: "모바일 앱" },
  { id: "ecommerce", label: "커머스" },
  { id: "devtool", label: "개발 도구" },
  { id: "design", label: "디자인" },
  { id: "other", label: "기타" },
];

const PRESET_COLORS = [
  "#2563EB", "#7C3AED", "#EA580C", "#059669",
  "#DC2626", "#0891B2", "#9333EA", "#CA8A04",
];

const DEFAULT_ABOUT: AboutMe = {
  name: "",
  title: "",
  bio: "",
  avatarUrl: "",
  location: "",
  availability: "none",
  skills: [],
  links: [],
  experience: [],
  education: [],
};

const REVENUE_DATA = [
  { m: "Jan", v: 42000 }, { m: "Feb", v: 51000 }, { m: "Mar", v: 47000 },
  { m: "Apr", v: 63000 }, { m: "May", v: 71000 }, { m: "Jun", v: 68000 },
  { m: "Jul", v: 84200 }, { m: "Aug", v: 91400 },
];

// ─── Default project data ─────────────────────────────────────────────────────

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "aria",
    name: "Aria AI",
    tagline: "RAG 파이프라인 기반 대화형 AI 플랫폼 · 스트리밍 응답",
    category: "ai-ml",
    tech: ["Next.js 14", "OpenAI API", "Pinecone", "PostgreSQL", "Redis"],
    role: "Full-stack + ML Infra",
    github: "",
    liveUrl: "",
    preferred: "phone",
    color: "#2563EB",
    demoCredentials: [
      { label: "Email", value: "demo@aria.ai" },
      { label: "Password", value: "demo1234" },
    ],
    hotspots: [
      { id: "h1", x: 50, y: 84, label: "스트리밍 입력", description: "WebSocket으로 토큰을 실시간 스트리밍(~60 tok/s). WS 실패 시 SSE fallback. p95 지연시간 < 200ms." },
      { id: "h2", x: 78, y: 18, label: "RAG 검색", description: "Pinecone에서 Top-5 임베딩 검색 (cosine sim ≥ 0.78). 컨텍스트 윈도우 128k tokens." },
    ],
    logs: [
      { method: "POST", endpoint: "/api/v1/chat/complete", status: 200, time: 423, response: '{ "id": "msg_01Xk", "tokens": 142, "model": "gpt-4o-mini" }' },
      { method: "GET", endpoint: "/api/v1/vectors/query", status: 200, time: 67, response: '{ "results": 5, "top_score": 0.91, "ns": "aria-prod" }' },
      { method: "POST", endpoint: "/api/v1/auth/verify", status: 200, time: 31, response: '{ "valid": true, "uid": "demo_42", "plan": "pro" }' },
    ],
  },
  {
    id: "ledger",
    name: "Ledger",
    tagline: "TimescaleDB 기반 실시간 SaaS 재무 분석 대시보드",
    category: "dashboard",
    tech: ["React", "FastAPI", "TimescaleDB", "Kafka", "AWS Lambda"],
    role: "Lead Frontend + API 설계",
    github: "",
    liveUrl: "",
    preferred: "desktop",
    color: "#7C3AED",
    demoCredentials: [
      { label: "Email", value: "admin@ledger.io" },
      { label: "Password", value: "demo1234" },
    ],
    hotspots: [
      { id: "h1", x: 62, y: 38, label: "실시간 매출 차트", description: "TimescaleDB 1h 집계. WebSocket 구독으로 30초마다 갱신. 99.98% uptime SLA." },
      { id: "h2", x: 12, y: 55, label: "RBAC 사이드바", description: "Admin=전체 조직, Member=소속 팀만. JWT claims 클라이언트 디코딩, 서버에서 scope 재검증." },
    ],
    logs: [
      { method: "GET", endpoint: "/api/v2/metrics/revenue", status: 200, time: 89, response: '{ "total": 84200, "change": "+12.3%", "period": "2024-08" }' },
      { method: "WS", endpoint: "ws://live.ledger.io/subscribe", status: 101, time: 12, response: '{ "event": "connected", "channel": "metrics-live" }' },
      { method: "GET", endpoint: "/api/v2/transactions", status: 200, time: 45, response: '{ "count": 247, "cursor": "txn_abc123" }' },
    ],
  },
  {
    id: "nomad",
    name: "Nomad",
    tagline: "NLP 자연어 검색 + Stripe 3D Secure 결제 여행 플랫폼",
    category: "mobile",
    tech: ["React Native", "Node.js", "Stripe", "Google Maps API", "MongoDB"],
    role: "Full-stack + 모바일",
    github: "",
    liveUrl: "",
    preferred: "phone",
    color: "#EA580C",
    demoCredentials: [
      { label: "Email", value: "demo@nomad.app" },
      { label: "Password", value: "demo1234" },
    ],
    hotspots: [
      { id: "h1", x: 50, y: 22, label: "NLP 검색", description: "\"유럽 해변 80만원 이하\" → GPT-4 function calling으로 {region:EU, budget:800, type:beach} 추출." },
      { id: "h2", x: 82, y: 72, label: "Stripe 결제", description: "3D Secure 2.0. 멱등성 키로 중복 결제 방지. 예약 webhook → Kafka → 이메일 서비스." },
    ],
    logs: [
      { method: "POST", endpoint: "/api/v1/search/nlp", status: 200, time: 312, response: '{ "intent": "beach_trip", "filters": { "budget": 800, "region": "EU" } }' },
      { method: "GET", endpoint: "/api/v1/destinations", status: 200, time: 56, response: '{ "count": 23, "featured": ["Santorini", "Algarve"] }' },
      { method: "POST", endpoint: "/api/v1/bookings/confirm", status: 201, time: 891, response: '{ "booking_id": "bk_789xyz", "status": "confirmed" }' },
    ],
  },
];

// ─── API hooks ────────────────────────────────────────────────────────────────

function useProjects() {
  const [projects, setProjectsState] = useState<Project[]>(DEFAULT_PROJECTS);

  useEffect(() => {
    fetch("/api/projects")
      .then(r => r.json())
      .then(setProjectsState)
      .catch(() => {});
  }, []);

  const saveProject = async (data: Partial<Project> & { id?: string }): Promise<Project> => {
    if (data.id) {
      const res = await fetch(`/api/projects/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated: Project = await res.json();
      setProjectsState(prev => prev.map(p => p.id === data.id ? updated : p));
      return updated;
    } else {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const created: Project = await res.json();
      setProjectsState(prev => [...prev, created]);
      return created;
    }
  };

  const deleteProject = async (id: string) => {
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjectsState(prev => prev.filter(p => p.id !== id));
  };

  return { projects, saveProject, deleteProject };
}

// ─── StatusBar ────────────────────────────────────────────────────────────────

function StatusBar({ light = false }: { light?: boolean }) {
  return (
    <div className={`flex justify-between items-center px-5 pt-3 pb-1.5 text-[10px] font-medium flex-shrink-0 ${light ? "text-black/50" : "text-white/50"}`}>
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <Wifi className="w-3 h-3" />
        <BatteryFull className="w-3 h-3" />
      </div>
    </div>
  );
}

// ─── Demo: Aria AI ────────────────────────────────────────────────────────────

function AriaDemo({ onAction, hotspots, activeHotspot, onHotspotClick }: {
  onAction: () => void;
  hotspots: Hotspot[];
  activeHotspot: string | null;
  onHotspotClick: (id: string) => void;
}) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "안녕하세요! 저는 Aria입니다. 무엇을 도와드릴까요?" },
    { role: "user", text: "3분기 매출 트렌드 보여줘" },
    { role: "assistant", text: "3분기 매출은 $247K — QoQ 23% 증가했습니다. Enterprise 티어가 41% 성장해 주요 동인이 됐어요. 세그먼트별 분석이 필요하신가요?" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = () => {
    if (!input.trim()) return;
    setMessages(m => [...m, { role: "user", text: input.trim() }]);
    setInput("");
    setIsTyping(true);
    onAction();
    setTimeout(() => {
      setIsTyping(false);
      setMessages(m => [...m, { role: "assistant", text: "관련 문서 3개를 찾았습니다 (최고 유사도 0.91). 3분기 전반에 걸쳐 사용량이 증가했으며, Enterprise의 retention이 97.2%로 가장 강합니다." }]);
    }, 1500);
  };

  useEffect(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, [messages, isTyping]);

  return (
    <div className="relative flex flex-col h-full bg-[#0A0B14]">
      <StatusBar />
      <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-white/5 flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-white text-[12px] font-semibold">Aria</div>
          <div className="text-[9px] text-[#2563EB] flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
            GPT-4o · Connected
          </div>
        </div>
        <MoreHorizontal className="w-4 h-4 text-white/20 flex-shrink-0" />
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0" style={{ scrollbarWidth: "none" }}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role === "assistant" && (
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
                <Zap className="w-2.5 h-2.5 text-white" />
              </div>
            )}
            <div className={`max-w-[76%] px-3 py-2 rounded-2xl text-[11px] leading-relaxed ${m.role === "user" ? "bg-[#2563EB] text-white font-medium rounded-br-sm" : "bg-white/7 text-white/80 rounded-bl-sm"}`}>
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center mr-2 flex-shrink-0">
              <Zap className="w-2.5 h-2.5 text-white" />
            </div>
            <div className="bg-white/7 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
              {[0, 150, 300].map(d => (
                <span key={d} className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="p-3 border-t border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2 bg-white/6 rounded-full px-4 py-2.5">
          <input
            className="flex-1 bg-transparent text-white text-[11px] placeholder-white/25 outline-none"
            placeholder="Aria에게 무엇이든 물어보세요..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
          />
          <button onClick={send} className="w-6 h-6 rounded-full bg-[#2563EB] flex items-center justify-center flex-shrink-0">
            <Send className="w-3 h-3 text-white" />
          </button>
        </div>
      </div>
      <HotspotMarkers hotspots={hotspots} activeHotspot={activeHotspot} onHotspotClick={onHotspotClick} color="#2563EB" />
    </div>
  );
}

// ─── Demo: Ledger ─────────────────────────────────────────────────────────────

function LedgerDemo({ onAction, device, hotspots, activeHotspot, onHotspotClick }: {
  onAction: () => void;
  device: Device;
  hotspots: Hotspot[];
  activeHotspot: string | null;
  onHotspotClick: (id: string) => void;
}) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const compact = device === "phone";
  const navItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "transactions", icon: CreditCard, label: "Transactions" },
    { id: "analytics", icon: BarChart2, label: "Analytics" },
    { id: "users", icon: Users, label: "Users" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="relative flex h-full bg-[#0A0D1C] text-white overflow-hidden">
      {!compact && (
        <div className="w-44 bg-[#0C1024] border-r border-white/5 flex flex-col py-4 flex-shrink-0">
          <div className="px-4 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-[#7C3AED] rounded-lg flex items-center justify-center">
                <BarChart2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-sm tracking-tight">Ledger</span>
            </div>
          </div>
          <nav className="flex-1 space-y-0.5 px-2">
            {navItems.map(item => (
              <button key={item.id} onClick={() => { setActiveNav(item.id); onAction(); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] transition-colors ${activeNav === item.id ? "bg-[#7C3AED]/12 text-[#7C3AED] font-semibold" : "text-white/35 hover:text-white/60 hover:bg-white/4"}`}>
                <item.icon className="w-3.5 h-3.5" />{item.label}
              </button>
            ))}
          </nav>
          <div className="px-3 mt-2">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <div className="w-5 h-5 rounded-full bg-[#7C3AED]/30 flex items-center justify-center text-[8px] font-bold text-[#7C3AED]">A</div>
              <div>
                <div className="text-[9px] font-semibold">Admin</div>
                <div className="text-[8px] text-white/25">demo@ledger.io</div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto min-w-0" style={{ scrollbarWidth: "none" }}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`font-bold ${compact ? "text-[12px]" : "text-[13px]"}`}>Dashboard</h1>
              <p className="text-[9px] text-white/30">August 2024</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[9px] text-green-400 font-mono">Live</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            {[
              { label: "Revenue", value: "$84.2K", change: "+12.3%", up: true, icon: DollarSign },
              { label: "MRR", value: "$21.1K", change: "+8.7%", up: true, icon: TrendingUp },
              { label: "Active Users", value: "1,247", change: "+3.2%", up: true, icon: Users },
              { label: "Churn Rate", value: "2.1%", change: "-0.4%", up: false, icon: Activity },
            ].map((stat, i) => (
              <div key={i} className="bg-[#0C1024] rounded-xl p-3 border border-white/5">
                <div className="flex items-start justify-between mb-1.5">
                  <stat.icon className="w-3 h-3 text-white/25" />
                  <span className={`text-[9px] font-semibold ${stat.up ? "text-green-400" : "text-red-400"}`}>{stat.change}</span>
                </div>
                <div className={`font-bold ${compact ? "text-[12px]" : "text-sm"}`}>{stat.value}</div>
                <div className="text-[8px] text-white/30 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="bg-[#0C1024] rounded-xl p-3.5 border border-white/5 mb-3">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold">Revenue Trend</span>
              <span className="text-[9px] text-white/25 font-mono">8 months</span>
            </div>
            <ResponsiveContainer width="100%" height={90}>
              <AreaChart data={REVENUE_DATA} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="m" tick={{ fontSize: 8, fill: "rgba(255,255,255,0.25)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#141929", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 10, color: "#E4E6F0" }}
                  formatter={(v: number) => [`$${(v / 1000).toFixed(1)}K`, "Revenue"]} />
                <Area type="monotone" dataKey="v" stroke="#7C3AED" strokeWidth={2} fill="url(#rvg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-[#0C1024] rounded-xl border border-white/5">
            <div className="p-3 border-b border-white/5 flex items-center justify-between">
              <span className="text-[11px] font-semibold">Transactions</span>
              <span className="text-[9px] text-white/25">247 total</span>
            </div>
            {[
              { name: "Acme Corp", amount: "+$2,400", type: "Enterprise", time: "2m ago" },
              { name: "Globex LLC", amount: "+$890", type: "Pro", time: "14m ago" },
              { name: "Initech", amount: "+$320", type: "Starter", time: "1h ago" },
              { name: "Umbrella Co", amount: "-$140", type: "Refund", time: "3h ago" },
            ].map((tx, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2.5 border-b border-white/3 last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-md bg-[#7C3AED]/12 flex items-center justify-center text-[8px] font-bold text-[#7C3AED]">{tx.name[0]}</div>
                  <div>
                    <div className="text-[10px] font-medium">{tx.name}</div>
                    <div className="text-[8px] text-white/25">{tx.type} · {tx.time}</div>
                  </div>
                </div>
                <span className={`text-[10px] font-semibold ${tx.amount.startsWith("+") ? "text-green-400" : "text-red-400"}`}>{tx.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <HotspotMarkers hotspots={hotspots} activeHotspot={activeHotspot} onHotspotClick={onHotspotClick} color="#7C3AED" />
    </div>
  );
}

// ─── Demo: Nomad ─────────────────────────────────────────────────────────────

function NomadDemo({ onAction, hotspots, activeHotspot, onHotspotClick }: {
  onAction: () => void;
  hotspots: Hotspot[];
  activeHotspot: string | null;
  onHotspotClick: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [booked, setBooked] = useState<string | null>(null);
  const destinations = [
    { name: "Santorini", country: "Greece", price: 749, rating: 4.9, img: "photo-1570077188670-e3a8d69ac5ff", nights: 5 },
    { name: "Algarve", country: "Portugal", price: 620, rating: 4.8, img: "photo-1555881400-74d7acaacd8b", nights: 7 },
    { name: "Dubrovnik", country: "Croatia", price: 580, rating: 4.7, img: "photo-1555990793-da11153b2473", nights: 4 },
  ];

  return (
    <div className="relative flex flex-col h-full bg-[#F7F4EF] text-[#1a1929] overflow-y-auto" style={{ scrollbarWidth: "none" }}>
      <div className="h-[3px] bg-gradient-to-r from-[#EA580C] via-[#DC2626] to-[#DB2777] flex-shrink-0" />
      <div className="flex justify-between items-center px-5 pt-3 pb-1 text-[10px] font-medium text-[#1a1929]/50 flex-shrink-0">
        <span>9:41</span>
        <div className="flex items-center gap-1.5"><Wifi className="w-3 h-3" /><BatteryFull className="w-3 h-3" /></div>
      </div>
      <div className="px-4 pt-2 pb-3 flex-shrink-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <Plane className="w-4 h-4 text-[#EA580C]" />
          <span className="font-bold text-[15px] tracking-tight">nomad</span>
        </div>
        <p className="text-[10px] text-[#1a1929]/35">{"Where to next, Alex?"}</p>
      </div>
      <div className="px-4 mb-4 flex-shrink-0">
        <div className="flex items-center gap-2 bg-white rounded-2xl px-4 py-3 shadow-sm border border-black/6">
          <Search className="w-3.5 h-3.5 text-[#1a1929]/25" />
          <input className="flex-1 bg-transparent text-[11px] placeholder-[#1a1929]/30 outline-none text-[#1a1929]"
            placeholder="Beach in Europe under $800..." value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && onAction()} />
        </div>
      </div>
      <div className="px-4 space-y-3 pb-6 flex-shrink-0">
        <p className="text-[9px] font-bold text-[#1a1929]/35 uppercase tracking-widest">Featured Destinations</p>
        {destinations.map(dest => (
          <div key={dest.name} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-black/5">
            <div className="h-28 relative overflow-hidden">
              <img src={`https://images.unsplash.com/${dest.img}?w=400&h=200&fit=crop&auto=format`} alt={dest.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute bottom-2 left-3 text-white">
                <div className="text-[13px] font-bold leading-tight">{dest.name}</div>
                <div className="text-[9px] flex items-center gap-1 opacity-80"><MapPin className="w-2.5 h-2.5" />{dest.country}</div>
              </div>
              <div className="absolute top-2 right-2 bg-black/35 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-0.5">
                <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                <span className="text-[9px] text-white">{dest.rating}</span>
              </div>
            </div>
            <div className="p-3 flex items-center justify-between">
              <div>
                <div className="text-[9px] text-[#1a1929]/40">{dest.nights}박 · 모두 포함</div>
                <div className="text-[13px] font-bold text-[#1a1929]">${dest.price} <span className="text-[9px] font-normal text-[#1a1929]/35">/인</span></div>
              </div>
              <button onClick={() => { setBooked(dest.name); onAction(); }}
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold transition-all ${booked === dest.name ? "bg-green-100 text-green-700" : "bg-[#EA580C] text-white"}`}>
                {booked === dest.name ? "✓ 예약완료" : "예약하기"}
              </button>
            </div>
          </div>
        ))}
      </div>
      <HotspotMarkers hotspots={hotspots} activeHotspot={activeHotspot} onHotspotClick={onHotspotClick} color="#EA580C" />
    </div>
  );
}

// ─── Hotspot markers ──────────────────────────────────────────────────────────

function HotspotMarkers({ hotspots, activeHotspot, onHotspotClick, color }: {
  hotspots: Hotspot[];
  activeHotspot: string | null;
  onHotspotClick: (id: string) => void;
  color: string;
}) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {hotspots.map((h, i) => (
        <button key={h.id} className="absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-200"
          style={{ left: `${h.x}%`, top: `${h.y}%`, border: `1.5px solid ${color}`, backgroundColor: activeHotspot === h.id ? color : "rgba(8,10,20,0.75)", color: activeHotspot === h.id ? "#fff" : color, boxShadow: `0 0 16px ${color}50`, backdropFilter: "blur(4px)" }}
          onClick={() => onHotspotClick(h.id)}>
          {i + 1}
        </button>
      ))}
    </div>
  );
}

// ─── Iframe viewer ────────────────────────────────────────────────────────────

function IframeViewer({ url, color }: { url: string; color: string }) {
  const [loaded, setLoaded] = useState(false);
  const [key, setKey] = useState(0);

  return (
    <div className="relative w-full h-full bg-white">
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: `${color}40`, borderTopColor: color }} />
          <p className="text-[11px] text-gray-400">로딩 중...</p>
        </div>
      )}
      <iframe
        key={key}
        src={url}
        className="w-full h-full border-none"
        onLoad={() => setLoaded(true)}
        title="Portfolio preview"
        allow="fullscreen"
      />
      {loaded && (
        <div className="absolute bottom-2 right-2 flex gap-1">
          <button onClick={() => { setLoaded(false); setKey(k => k + 1); }}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-medium bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors">
            <RefreshCw className="w-2.5 h-2.5" /> 새로고침
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-medium bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors">
            <ExternalLink className="w-2.5 h-2.5" /> 새 탭
          </a>
        </div>
      )}
    </div>
  );
}

// ─── Generic placeholder (no URL set) ────────────────────────────────────────

function EmptyDemo({ project, onEdit }: { project: Project; onEdit: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50 text-center px-8">
      <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center mb-4">
        <Globe className="w-6 h-6 text-gray-300" />
      </div>
      <p className="text-sm font-semibold text-gray-700 mb-2">{project.name}</p>
      <p className="text-xs text-gray-400 leading-relaxed mb-6 max-w-[220px]">
        라이브 URL을 등록하면 이 기기 프레임 안에서 실제 사이트를 체험할 수 있어요.
      </p>
      <button onClick={onEdit}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all"
        style={{ backgroundColor: project.color }}>
        <Plus className="w-3.5 h-3.5" />
        URL 등록하기
      </button>
    </div>
  );
}

// ─── Device frames ────────────────────────────────────────────────────────────

function PhoneFrame({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="relative" style={{ width: 304 }}>
      <div className="absolute -left-[3px] top-24 w-[3px] h-8 bg-[#222230] rounded-l" />
      <div className="absolute -left-[3px] top-36 w-[3px] h-8 bg-[#222230] rounded-l" />
      <div className="absolute -right-[3px] top-28 w-[3px] h-14 bg-[#222230] rounded-r" />
      <div className="relative rounded-[46px] p-[10px]"
        style={{ background: "linear-gradient(145deg, #252535 0%, #181820 100%)", boxShadow: `0 0 0 1px rgba(255,255,255,0.07), 0 40px 100px rgba(0,0,0,0.25), 0 0 60px ${color}14` }}>
        <div className="absolute top-[14px] left-1/2 -translate-x-1/2 w-[88px] h-[26px] bg-black rounded-full z-20 flex items-center justify-end pr-2.5 gap-1.5">
          <div className="w-[10px] h-[10px] rounded-full bg-[#1a1a25]" style={{ boxShadow: `0 0 6px ${color}50` }} />
        </div>
        <div className="overflow-hidden rounded-[38px] bg-black" style={{ height: 618 }}>{children}</div>
        <div className="flex justify-center mt-2">
          <div className="w-24 h-[4px] rounded-full bg-white/12" />
        </div>
      </div>
    </div>
  );
}

function TabletFrame({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="relative" style={{ width: 540 }}>
      <div className="relative rounded-[32px] p-3"
        style={{ background: "linear-gradient(145deg, #252535 0%, #181820 100%)", boxShadow: `0 0 0 1px rgba(255,255,255,0.07), 0 40px 100px rgba(0,0,0,0.2), 0 0 60px ${color}14` }}>
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#1f1f2a] ring-1 ring-white/10 z-20" />
        <div className="overflow-hidden rounded-2xl bg-black" style={{ height: 672 }}>{children}</div>
        <div className="flex justify-center mt-2.5">
          <div className="w-28 h-[4px] rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}

function DesktopFrame({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div className="relative flex flex-col items-center" style={{ width: 760 }}>
      <div className="relative rounded-xl p-[7px] w-full"
        style={{ background: "linear-gradient(145deg, #252535 0%, #181820 100%)", boxShadow: `0 0 0 1px rgba(255,255,255,0.07), 0 40px 100px rgba(0,0,0,0.25), 0 0 60px ${color}14` }}>
        <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#1f1f2a] ring-1 ring-white/10 z-20" />
        <div className="overflow-hidden rounded-lg bg-black" style={{ height: 468 }}>
          <div className="flex items-center gap-1.5 bg-[#10101a] px-3 h-8 flex-shrink-0 border-b border-white/5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
            <div className="flex-1 mx-4">
              <div className="bg-[#1a1a2a] rounded-md px-3 py-0.5 text-[9px] text-white/25 text-center font-mono truncate max-w-xs mx-auto">
                {/* will be filled dynamically */}
              </div>
            </div>
          </div>
          <div style={{ height: "calc(100% - 32px)", overflow: "hidden" }}>{children}</div>
        </div>
      </div>
      <div className="w-20 h-10" style={{ clipPath: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)", background: "linear-gradient(to bottom, #1e1e2a, #16161e)" }} />
      <div className="w-44 h-[5px] rounded-full" style={{ background: "linear-gradient(to right, transparent, #1e1e2a, transparent)" }} />
    </div>
  );
}

// ─── Log panel ────────────────────────────────────────────────────────────────

function LogPanel({ entries, color }: { entries: LogEntry[]; color: string }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [entries]);

  const methodColor = (m: string) => ({ GET: "#2563EB", POST: "#059669", WS: "#7C3AED" }[m] ?? "#EA580C");
  const statusColor = (s: number) => s >= 200 && s < 300 ? "#059669" : s === 101 ? "#7C3AED" : "#DC2626";

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: "'Geist Mono', monospace" }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border flex-shrink-0">
        <Terminal className="w-3.5 h-3.5" style={{ color }} />
        <span className="text-xs font-semibold text-muted-foreground">API Activity</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
          <span className="text-[9px] text-muted-foreground">{entries.length} events</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0" style={{ scrollbarWidth: "none" }}>
        {entries.length === 0 && (
          <p className="text-[10px] text-muted-foreground text-center pt-6">데모를 클릭하면 API 호출이 표시됩니다</p>
        )}
        {entries.map(e => (
          <motion.div key={e.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="space-y-0.5">
            <div className="flex items-center gap-2 text-[10px]">
              <span className="font-bold w-7 flex-shrink-0" style={{ color: methodColor(e.method) }}>{e.method}</span>
              <span className="text-foreground/50 truncate flex-1 min-w-0">{e.endpoint}</span>
              <span className="flex-shrink-0 font-bold text-[9px]" style={{ color: statusColor(e.status) }}>{e.status}</span>
              <span className="flex-shrink-0 text-muted-foreground text-[9px]">{e.time}ms</span>
            </div>
            <div className="text-[9px] text-muted-foreground pl-9 truncate">{e.response}</div>
          </motion.div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// ─── Edit / Add Project Modal ─────────────────────────────────────────────────

interface ProjectForm {
  name: string;
  tagline: string;
  category: string;
  liveUrl: string;
  github: string;
  tech: string[];
  role: string;
  preferred: Device;
  color: string;
  demoCredentials: { label: string; value: string }[];
}

function ProjectModal({ project, onSave, onDelete, onClose }: {
  project: Project | null; // null = create new
  onSave: (data: Partial<Project> & { id?: string }) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const isNew = !project;
  const [form, setForm] = useState<ProjectForm>({
    name: project?.name ?? "",
    tagline: project?.tagline ?? "",
    category: project?.category ?? "other",
    liveUrl: project?.liveUrl ?? "",
    github: project?.github ?? "",
    tech: project?.tech ?? [],
    role: project?.role ?? "",
    preferred: project?.preferred ?? "desktop",
    color: project?.color ?? PRESET_COLORS[0],
    demoCredentials: project?.demoCredentials ?? [{ label: "Email", value: "" }, { label: "Password", value: "" }],
  });
  const [techInput, setTechInput] = useState("");
  const [urlOk, setUrlOk] = useState<boolean | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const addTech = () => {
    const t = techInput.trim();
    if (t && !form.tech.includes(t)) {
      setForm(f => ({ ...f, tech: [...f.tech, t] }));
      setTechInput("");
    }
  };

  const testUrl = () => {
    if (!form.liveUrl.startsWith("http")) { setUrlOk(false); return; }
    setUrlOk(null);
    setTimeout(() => setUrlOk(true), 800);
  };

  const submit = () => {
    if (!form.name.trim()) return;
    onSave({
      id: project?.id,
      ...form,
      hotspots: project?.hotspots ?? [],
      logs: project?.logs ?? [],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-foreground">{isNew ? "새 프로젝트 추가" : "프로젝트 편집"}</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">URL을 등록하면 기기 프레임 안에서 실제 사이트가 표시됩니다</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: "none" }}>
          {/* Name */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">프로젝트 이름 *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
              placeholder="My Project" />
          </div>

          {/* URL — the main feature */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
              <Globe className="w-3 h-3 inline mr-1" />라이브 URL
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input value={form.liveUrl} onChange={e => { setForm(f => ({ ...f, liveUrl: e.target.value })); setUrlOk(null); }}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all pr-8"
                  placeholder="https://your-project.vercel.app" />
                {urlOk !== null && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    {urlOk ? <Check className="w-3.5 h-3.5 text-green-500" /> : <AlertCircle className="w-3.5 h-3.5 text-red-400" />}
                  </span>
                )}
              </div>
              <button onClick={testUrl}
                className="px-3 py-2.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all whitespace-nowrap">
                테스트
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">※ X-Frame-Options가 설정된 사이트는 iframe에서 표시되지 않을 수 있습니다</p>
          </div>

          {/* GitHub */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">GitHub URL</label>
            <input value={form.github} onChange={e => setForm(f => ({ ...f, github: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
              placeholder="https://github.com/username/repo" />
          </div>

          {/* Category + preferred device in a row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">카테고리</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none cursor-pointer">
                {CATEGORIES.filter(c => c.id !== "all").map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">기기 선호</label>
              <div className="flex gap-1 h-[42px]">
                {(["phone", "tablet", "desktop"] as Device[]).map(d => {
                  const Icon = d === "phone" ? Smartphone : d === "tablet" ? Tablet : Monitor;
                  return (
                    <button key={d} onClick={() => setForm(f => ({ ...f, preferred: d }))}
                      className={`flex-1 flex items-center justify-center rounded-lg border text-xs transition-all ${form.preferred === d ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-foreground/20"}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">한줄 설명</label>
            <input value={form.tagline} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
              placeholder="프로젝트를 한 문장으로 설명해주세요" />
          </div>

          {/* Tech stack */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">기술 스택</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.tech.map(t => (
                <span key={t} className="flex items-center gap-1 px-2.5 py-1 bg-secondary rounded-lg text-[11px] font-medium border border-border">
                  {t}
                  <button onClick={() => setForm(f => ({ ...f, tech: f.tech.filter(x => x !== t) }))} className="text-muted-foreground hover:text-foreground ml-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={techInput} onChange={e => setTechInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTech())}
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 transition-all"
                placeholder="React (Enter로 추가)" />
              <button onClick={addTech} className="px-3 py-2 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">추가</button>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">내 역할</label>
            <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 transition-all"
              placeholder="Full-stack Engineer" />
          </div>

          {/* Demo credentials */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">데모 계정 (선택)</label>
            <div className="space-y-2">
              {form.demoCredentials.map((cred, i) => (
                <div key={i} className="flex gap-2">
                  <input value={cred.label} onChange={e => setForm(f => ({ ...f, demoCredentials: f.demoCredentials.map((c, j) => j === i ? { ...c, label: e.target.value } : c) }))}
                    className="w-24 px-2.5 py-2 rounded-lg border border-border bg-secondary text-[12px] text-muted-foreground outline-none"
                    placeholder="Email" />
                  <input value={cred.value} onChange={e => setForm(f => ({ ...f, demoCredentials: f.demoCredentials.map((c, j) => j === i ? { ...c, value: e.target.value } : c) }))}
                    className="flex-1 px-2.5 py-2 rounded-lg border border-border bg-secondary text-[12px] text-foreground outline-none"
                    placeholder="demo@example.com" />
                  <button onClick={() => setForm(f => ({ ...f, demoCredentials: f.demoCredentials.filter((_, j) => j !== i) }))}
                    className="px-2 text-muted-foreground hover:text-foreground transition-colors"><X className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              <button onClick={() => setForm(f => ({ ...f, demoCredentials: [...f.demoCredentials, { label: "", value: "" }] }))}
                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                <Plus className="w-3 h-3" /> 항목 추가
              </button>
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">액센트 색상</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className="w-7 h-7 rounded-full transition-all"
                  style={{ backgroundColor: c, boxShadow: form.color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : "none" }} />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border flex-shrink-0">
          <div>
            {!isNew && onDelete && (
              showDeleteConfirm ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-red-500">정말 삭제할까요?</span>
                  <button onClick={onDelete} className="px-2.5 py-1 rounded-md bg-red-50 text-red-600 text-[11px] font-semibold hover:bg-red-100 transition-colors">삭제</button>
                  <button onClick={() => setShowDeleteConfirm(false)} className="px-2.5 py-1 rounded-md text-muted-foreground text-[11px] hover:text-foreground transition-colors">취소</button>
                </div>
              ) : (
                <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-red-500 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" /> 삭제
                </button>
              )
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">취소</button>
            <button onClick={submit} disabled={!form.name.trim()}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-40"
              style={{ backgroundColor: form.color }}>
              {isNew ? "프로젝트 추가" : "저장"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── useAboutMe hook ──────────────────────────────────────────────────────────

function useAboutMe() {
  const [about, setAboutState] = useState<AboutMe>(DEFAULT_ABOUT);

  useEffect(() => {
    fetch("/api/about")
      .then(r => r.json())
      .then(data => setAboutState({ ...DEFAULT_ABOUT, ...data }))
      .catch(() => {});
  }, []);

  const setAbout = (u: AboutMe) => {
    setAboutState(u);
    fetch("/api/about", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(u),
    }).catch(() => {});
  };

  return { about, setAbout };
}

// ─── AboutMeView ──────────────────────────────────────────────────────────────

function AboutMeView({ about, onEdit }: { about: AboutMe; onEdit: () => void }) {
  const avail = about.availability;
  const isEmpty = !about.name && !about.bio && about.skills.length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-8">
        <div className="w-20 h-20 rounded-full bg-secondary border-2 border-dashed border-border flex items-center justify-center mb-5">
          <User className="w-8 h-8 text-muted-foreground/40" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">자기소개를 작성해주세요</h2>
        <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-sm">
          이름, 역할, 경력, 기술 스택, 연락처 등을 입력하면 방문자에게 나를 소개할 수 있어요.
        </p>
        <button onClick={onEdit}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-80 transition-all">
          <Pencil className="w-4 h-4" /> 소개 작성하기
        </button>
      </div>
    );
  }

  return (
    <motion.div key="about-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="grid gap-6" style={{ gridTemplateColumns: "280px 1fr" }}>

      {/* ── Profile card (left) ── */}
      <div className="flex flex-col gap-4 sticky top-24 self-start">
        <div className="bg-card rounded-2xl border border-border p-6 flex flex-col items-center text-center gap-4">
          {/* Avatar */}
          <div className="relative">
            {about.avatarUrl ? (
              <img src={about.avatarUrl} alt={about.name}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-background shadow-md" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center ring-4 ring-background shadow-md">
                <User className="w-10 h-10 text-blue-300" />
              </div>
            )}
            {avail === "open" && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-card flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-foreground">{about.name || "이름 없음"}</h2>
            {about.title && <p className="text-sm text-muted-foreground mt-0.5">{about.title}</p>}
            {about.location && (
              <div className="flex items-center justify-center gap-1.5 mt-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" />{about.location}
              </div>
            )}
          </div>

          {/* Availability badge */}
          <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
            avail === "open" ? "bg-green-50 text-green-700 border border-green-200" :
            avail === "busy" ? "bg-amber-50 text-amber-700 border border-amber-200" :
            "bg-secondary text-muted-foreground border border-border"
          }`}>
            {avail === "open" ? "🟢 오픈 투 워크" : avail === "busy" ? "🟡 현재 재직 중" : "상태 미설정"}
          </div>

          {/* Links */}
          {about.links.length > 0 && (
            <div className="w-full space-y-1.5">
              {about.links.map((lk, i) => (
                <a key={i} href={lk.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                  <Link2 className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{lk.label}</span>
                  <ArrowUpRight className="w-3 h-3 ml-auto flex-shrink-0 opacity-50" />
                </a>
              ))}
            </div>
          )}

          <button onClick={onEdit}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
            <Pencil className="w-3.5 h-3.5" /> 편집
          </button>
        </div>
      </div>

      {/* ── Detail sections (right) ── */}
      <div className="space-y-5">
        {/* Bio */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">자기소개</h3>
          {about.bio ? (
            <p className="text-foreground/80 leading-relaxed text-sm whitespace-pre-wrap">{about.bio}</p>
          ) : (
            <p className="text-muted-foreground/50 italic text-sm">자기소개가 없습니다.</p>
          )}
        </div>

        {/* Skills */}
        {about.skills.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">기술 스택</h3>
            <div className="flex flex-wrap gap-2">
              {about.skills.map(s => (
                <span key={s} className="px-3 py-1.5 rounded-lg bg-secondary border border-border text-sm font-medium text-foreground/80">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {about.experience.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-5">경력</h3>
            <div className="space-y-5">
              {about.experience.map((exp, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center pt-1">
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    {i < about.experience.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
                  </div>
                  <div className={`min-w-0 ${i < about.experience.length - 1 ? "pb-5" : ""}`}>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-foreground">{exp.role}</span>
                      <span className="text-muted-foreground text-sm">· {exp.company}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground font-mono">{exp.period}</span>
                    {exp.desc && <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{exp.desc}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {about.education.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">학력</h3>
            <div className="space-y-3">
              {about.education.map((ed, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center flex-shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{ed.school}</div>
                    <div className="text-xs text-muted-foreground">{ed.degree} · {ed.period}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── AboutMeModal ─────────────────────────────────────────────────────────────

function AboutMeModal({ about, onSave, onClose }: {
  about: AboutMe;
  onSave: (data: AboutMe) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<AboutMe>({ ...about });
  const [skillInput, setSkillInput] = useState("");

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) {
      setForm(f => ({ ...f, skills: [...f.skills, s] }));
      setSkillInput("");
    }
  };

  const addExp = () => setForm(f => ({ ...f, experience: [...f.experience, { company: "", role: "", period: "", desc: "" }] }));
  const updateExp = (i: number, field: keyof typeof form.experience[0], val: string) =>
    setForm(f => ({ ...f, experience: f.experience.map((e, j) => j === i ? { ...e, [field]: val } : e) }));
  const removeExp = (i: number) => setForm(f => ({ ...f, experience: f.experience.filter((_, j) => j !== i) }));

  const addEdu = () => setForm(f => ({ ...f, education: [...f.education, { school: "", degree: "", period: "" }] }));
  const updateEdu = (i: number, field: keyof typeof form.education[0], val: string) =>
    setForm(f => ({ ...f, education: f.education.map((e, j) => j === i ? { ...e, [field]: val } : e) }));
  const removeEdu = (i: number) => setForm(f => ({ ...f, education: f.education.filter((_, j) => j !== i) }));

  const addLink = () => setForm(f => ({ ...f, links: [...f.links, { label: "", url: "" }] }));
  const updateLink = (i: number, field: "label" | "url", val: string) =>
    setForm(f => ({ ...f, links: f.links.map((l, j) => j === i ? { ...l, [field]: val } : l) }));
  const removeLink = (i: number) => setForm(f => ({ ...f, links: f.links.filter((_, j) => j !== i) }));

  const inputCls = "w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold">소개 편집</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">방문자에게 보여줄 프로필 정보를 입력하세요</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: "none" }}>

          {/* Basic info */}
          <div className="space-y-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">기본 정보</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">이름</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="홍길동" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">직함 / 역할</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} placeholder="Full-stack Developer" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">위치</label>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className={inputCls} placeholder="Seoul, Korea" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">재직 상태</label>
                <select value={form.availability} onChange={e => setForm(f => ({ ...f, availability: e.target.value as AboutMe["availability"] }))}
                  className={`${inputCls} cursor-pointer`}>
                  <option value="none">설정 안함</option>
                  <option value="open">🟢 오픈 투 워크</option>
                  <option value="busy">🟡 현재 재직 중</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1.5">프로필 이미지 URL</label>
              <input value={form.avatarUrl} onChange={e => setForm(f => ({ ...f, avatarUrl: e.target.value }))} className={inputCls} placeholder="https://..." />
            </div>
          </div>

          {/* Bio */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">자기소개</p>
            <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={4}
              className={`${inputCls} resize-none leading-relaxed`}
              placeholder="안녕하세요! 저는 사용자 경험을 중심으로 생각하는 풀스택 개발자입니다..." />
          </div>

          {/* Skills */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">기술 스택</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.skills.map(s => (
                <span key={s} className="flex items-center gap-1 px-2.5 py-1 bg-secondary rounded-lg text-[11px] font-medium border border-border">
                  {s}
                  <button onClick={() => setForm(f => ({ ...f, skills: f.skills.filter(x => x !== s) }))}
                    className="text-muted-foreground hover:text-foreground ml-0.5"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())}
                className={`${inputCls} flex-1`} placeholder="React (Enter로 추가)" />
              <button onClick={addSkill} className="px-3 py-2.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">추가</button>
            </div>
          </div>

          {/* Experience */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">경력</p>
              <button onClick={addExp} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                <Plus className="w-3.5 h-3.5" /> 추가
              </button>
            </div>
            <div className="space-y-3">
              {form.experience.map((exp, i) => (
                <div key={i} className="p-3 rounded-xl border border-border bg-secondary/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground">경력 {i + 1}</span>
                    <button onClick={() => removeExp(i)} className="text-muted-foreground hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={exp.role} onChange={e => updateExp(i, "role", e.target.value)} className={inputCls} placeholder="역할 (예: Frontend Developer)" />
                    <input value={exp.company} onChange={e => updateExp(i, "company", e.target.value)} className={inputCls} placeholder="회사명" />
                  </div>
                  <input value={exp.period} onChange={e => updateExp(i, "period", e.target.value)} className={inputCls} placeholder="기간 (예: 2022.03 – 현재)" />
                  <input value={exp.desc} onChange={e => updateExp(i, "desc", e.target.value)} className={inputCls} placeholder="주요 업무 (선택)" />
                </div>
              ))}
              {form.experience.length === 0 && (
                <button onClick={addExp} className="w-full p-3 rounded-xl border border-dashed border-border text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all flex items-center justify-center gap-2">
                  <Building2 className="w-3.5 h-3.5" /> 경력 추가
                </button>
              )}
            </div>
          </div>

          {/* Education */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">학력</p>
              <button onClick={addEdu} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                <Plus className="w-3.5 h-3.5" /> 추가
              </button>
            </div>
            <div className="space-y-3">
              {form.education.map((ed, i) => (
                <div key={i} className="p-3 rounded-xl border border-border bg-secondary/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground">학력 {i + 1}</span>
                    <button onClick={() => removeEdu(i)} className="text-muted-foreground hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                  </div>
                  <input value={ed.school} onChange={e => updateEdu(i, "school", e.target.value)} className={inputCls} placeholder="학교명" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={ed.degree} onChange={e => updateEdu(i, "degree", e.target.value)} className={inputCls} placeholder="전공 / 학위" />
                    <input value={ed.period} onChange={e => updateEdu(i, "period", e.target.value)} className={inputCls} placeholder="기간 (예: 2018–2022)" />
                  </div>
                </div>
              ))}
              {form.education.length === 0 && (
                <button onClick={addEdu} className="w-full p-3 rounded-xl border border-dashed border-border text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all flex items-center justify-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5" /> 학력 추가
                </button>
              )}
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">링크</p>
              <button onClick={addLink} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                <Plus className="w-3.5 h-3.5" /> 추가
              </button>
            </div>
            <div className="space-y-2">
              {form.links.map((lk, i) => (
                <div key={i} className="flex gap-2">
                  <input value={lk.label} onChange={e => updateLink(i, "label", e.target.value)}
                    className={`${inputCls} w-28`} placeholder="GitHub" />
                  <input value={lk.url} onChange={e => updateLink(i, "url", e.target.value)}
                    className={`${inputCls} flex-1`} placeholder="https://github.com/username" />
                  <button onClick={() => removeLink(i)} className="text-muted-foreground hover:text-red-500 transition-colors px-1"><X className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              {form.links.length === 0 && (
                <button onClick={addLink} className="w-full p-3 rounded-xl border border-dashed border-border text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all flex items-center justify-center gap-2">
                  <Link2 className="w-3.5 h-3.5" /> 링크 추가 (GitHub, LinkedIn, 이메일 등)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">취소</button>
          <button onClick={() => onSave(form)} className="px-5 py-2 rounded-lg bg-foreground text-background text-sm font-semibold hover:opacity-80 transition-all">저장</button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const { projects, saveProject, deleteProject } = useProjects();
  const { about, setAbout } = useAboutMe();
  const [view, setView] = useState<"about" | "projects">("projects");
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id ?? "");
  const [activeCategory, setActiveCategory] = useState("all");
  const [device, setDevice] = useState<Device>("desktop");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"info" | "log">("info");
  const [frameKey, setFrameKey] = useState(0);
  const [editingProject, setEditingProject] = useState<Project | null | "new">(null);
  const [editingAbout, setEditingAbout] = useState(false);

  const filteredProjects = activeCategory === "all"
    ? projects
    : projects.filter(p => p.category === activeCategory);

  const project = projects.find(p => p.id === activeProjectId) ?? projects[0];
  const hasLiveUrl = !!project?.liveUrl?.startsWith("http");
  const isBuiltInDemo = ["aria", "ledger", "nomad"].includes(project?.id ?? "");

  const addLog = useCallback(() => {
    if (!project) return;
    const tmpl = project.logs[Math.floor(Math.random() * Math.max(project.logs.length, 1))];
    if (!tmpl) return;
    setLogs(prev => [...prev.slice(-24), { id: Math.random().toString(36).slice(2), ...tmpl }]);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    setLogs([]);
    setActiveHotspot(null);
    setFrameKey(k => k + 1);
    setDevice(project.preferred);
    const timers: ReturnType<typeof setTimeout>[] = [];
    project.logs.slice(0, 3).forEach((tmpl, i) => {
      timers.push(setTimeout(() => {
        setLogs(prev => [...prev, { id: Math.random().toString(36).slice(2), ...tmpl }]);
      }, i * 500 + 300));
    });
    return () => timers.forEach(clearTimeout);
  }, [activeProjectId]);

  // When filter or project list changes, ensure activeProjectId is still valid
  useEffect(() => {
    if (filteredProjects.length > 0 && !filteredProjects.find(p => p.id === activeProjectId)) {
      setActiveProjectId(filteredProjects[0].id);
    }
  }, [activeCategory, projects]);

  const handleHotspotClick = (id: string) => {
    setActiveHotspot(prev => prev === id ? null : id);
    setActiveTab("info");
  };

  const handleSaveProject = async (data: Partial<Project> & { id?: string }) => {
    setEditingProject(null);
    const result = await saveProject(data);
    if (!data.id) setActiveProjectId(result.id);
  };

  const handleDeleteProject = async () => {
    if (!editingProject || editingProject === "new") return;
    const id = (editingProject as Project).id;
    const remaining = projects.filter(p => p.id !== id);
    if (activeProjectId === id && remaining.length > 0) setActiveProjectId(remaining[0].id);
    setEditingProject(null);
    await deleteProject(id);
  };

  const refresh = () => {
    setFrameKey(k => k + 1);
    setLogs([]);
    project?.logs.slice(0, 3).forEach((tmpl, i) => {
      setTimeout(() => {
        setLogs(prev => [...prev, { id: Math.random().toString(36).slice(2), ...tmpl }]);
      }, i * 400);
    });
  };

  const activeAnnotation = activeHotspot ? project?.hotspots.find(h => h.id === activeHotspot) : null;

  const deviceConfig = {
    phone: { label: "Phone", icon: Smartphone },
    tablet: { label: "Tablet", icon: Tablet },
    desktop: { label: "Desktop", icon: Monitor },
  };

  const renderDemo = () => {
    if (!project) return null;
    if (hasLiveUrl) return <IframeViewer url={project.liveUrl} color={project.color} />;
    const shared = { hotspots: project.hotspots, activeHotspot, onHotspotClick: handleHotspotClick };
    if (project.id === "aria") return <AriaDemo key={frameKey} onAction={addLog} {...shared} />;
    if (project.id === "ledger") return <LedgerDemo key={frameKey} onAction={addLog} device={device} {...shared} />;
    if (project.id === "nomad") return <NomadDemo key={frameKey} onAction={addLog} {...shared} />;
    return <EmptyDemo project={project} onEdit={() => setEditingProject(project)} />;
  };

  const renderFrame = (content: ReactNode) => {
    const props = { color: project?.color ?? "#2563EB", children: content };
    if (device === "phone") return <PhoneFrame {...props} />;
    if (device === "tablet") return <TabletFrame {...props} />;
    return <DesktopFrame {...props} />;
  };

  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'Figtree', system-ui, sans-serif" }}>
      {/* ── Header ── */}
      <header className="border-b border-border px-8 py-4 flex items-center justify-between sticky top-0 bg-background/90 backdrop-blur-sm z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg border border-border flex items-center justify-center">
            <Layers className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <span className="text-sm font-bold text-foreground">Portfolio</span>
            <span className="text-muted-foreground text-sm"> / Live Demo</span>
          </div>
        </div>
        <button onClick={() => setEditingProject("new")}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: project?.color ?? "#2563EB" }}>
          <Plus className="w-4 h-4" />
          프로젝트 추가
        </button>
      </header>

      <div className="max-w-[1440px] mx-auto px-8 py-8">
        <div className="grid gap-8" style={{ gridTemplateColumns: "260px 1fr" }}>

          {/* ── Left sidebar: categories + project list ── */}
          <aside className="flex flex-col gap-6 sticky top-24" style={{ maxHeight: "calc(100vh - 100px)" }}>

            {/* ── About Me nav item ── */}
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">네비게이션</p>
              <button
                onClick={() => setView("about")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  view === "about"
                    ? "bg-foreground text-background border-transparent"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}>
                <User className="w-4 h-4 flex-shrink-0" />
                <span>소개</span>
                {about.availability === "open" && (
                  <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 text-green-700">오픈</span>
                )}
              </button>
              <button
                onClick={() => setView("projects")}
                className={`mt-1 w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  view === "projects"
                    ? "bg-foreground text-background border-transparent"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}>
                <Layers className="w-4 h-4 flex-shrink-0" />
                <span>프로젝트</span>
                <span className="ml-auto text-[10px] font-mono text-muted-foreground">{projects.length}</span>
              </button>
            </div>

            {/* Category filter — only shown in projects view */}
            {view === "projects" && <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">카테고리</p>
              <div className="space-y-0.5">
                {CATEGORIES.map(cat => {
                  const count = cat.id === "all" ? projects.length : projects.filter(p => p.category === cat.id).length;
                  if (count === 0 && cat.id !== "all") return null;
                  return (
                    <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${activeCategory === cat.id ? "bg-secondary text-foreground font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}>
                      <span>{cat.label}</span>
                      <span className={`text-[10px] font-mono ${activeCategory === cat.id ? "text-muted-foreground" : "text-muted-foreground/50"}`}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>}

            {/* Project list — only shown in projects view */}
            {view === "projects" && <div className="flex-1 overflow-y-auto min-h-0" style={{ scrollbarWidth: "none" }}>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">프로젝트</p>
              <div className="space-y-2">
                {filteredProjects.map(p => {
                  const isActive = p.id === activeProjectId;
                  const catLabel = CATEGORIES.find(c => c.id === p.category)?.label ?? p.category;
                  return (
                    <div key={p.id} className={`group relative rounded-xl border transition-all duration-150 ${isActive ? "border-transparent shadow-sm" : "border-border hover:border-foreground/10"}`}
                      style={isActive ? { backgroundColor: `${p.color}0C`, boxShadow: `0 0 0 1px ${p.color}25` } : {}}>
                      <button onClick={() => setActiveProjectId(p.id)} className="w-full text-left p-3 pr-8">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                          <span className={`text-sm font-semibold truncate ${isActive ? "text-foreground" : "text-foreground/80"}`}>{p.name}</span>
                        </div>
                        <div className="flex items-center gap-2 pl-4">
                          <span className="text-[10px] text-muted-foreground">{catLabel}</span>
                          {p.liveUrl && (
                            <span className="flex items-center gap-1 text-[9px] font-semibold text-green-600">
                              <div className="w-1 h-1 rounded-full bg-green-500" />Live
                            </span>
                          )}
                          {!p.liveUrl && isBuiltInDemo && p.id === p.id && (
                            <span className="text-[9px] text-muted-foreground">시뮬레이션</span>
                          )}
                        </div>
                      </button>
                      <button onClick={() => setEditingProject(p)}
                        className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground hover:bg-secondary transition-all">
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}

                {/* Add project card */}
                <button onClick={() => setEditingProject("new")}
                  className="w-full p-3 rounded-xl border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-all flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" />
                  <span>새 프로젝트 추가</span>
                </button>
              </div>
            </div>}
          </aside>

          {/* ── Right: main area ── */}
          <main className="flex flex-col gap-6 min-w-0">

            {/* ── About Me view ── */}
            {view === "about" && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">소개</h1>
                    <p className="text-muted-foreground text-sm mt-1">방문자에게 나를 소개하는 프로필 페이지</p>
                  </div>
                  <button onClick={() => setEditingAbout(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                    <Pencil className="w-3.5 h-3.5" /> 편집
                  </button>
                </div>
                <AboutMeView about={about} onEdit={() => setEditingAbout(true)} />
              </>
            )}

            {/* ── Projects view: empty state ── */}
            {view === "projects" && projects.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-8">
                <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center mb-5">
                  <Layers className="w-8 h-8 text-muted-foreground/40" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">프로젝트가 없습니다</h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-sm">
                  첫 번째 프로젝트를 추가해 포트폴리오를 시작해보세요.
                </p>
                <button onClick={() => setEditingProject("new")}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-80 transition-all">
                  <Plus className="w-4 h-4" /> 프로젝트 추가
                </button>
              </div>
            )}

            {/* ── Projects view ── */}
            {view === "projects" && project && <>
            {/* Project header */}
            <div className="flex items-start justify-between gap-6 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold tracking-tight" style={{ color: project.color }}>{project.name}</h1>
                  {hasLiveUrl && (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border"
                      style={{ borderColor: `${project.color}30`, backgroundColor: `${project.color}0C`, color: project.color }}>
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: project.color }} />
                      실시간 미리보기
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{project.tagline || "설명을 추가하려면 편집하세요"}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => setEditingProject(project)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                  <Pencil className="w-3.5 h-3.5" />편집
                </button>
                <button onClick={refresh}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                  <RefreshCw className="w-3.5 h-3.5" />새로고침
                </button>
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: project.color }}>
                    <ExternalLink className="w-3.5 h-3.5" />열기
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                    <Github className="w-3.5 h-3.5" />GitHub
                  </a>
                )}
              </div>
            </div>

            {/* Device toggle */}
            <div className="flex items-center gap-1 p-1 rounded-xl border border-border bg-card w-fit">
              {(["phone", "tablet", "desktop"] as Device[]).map(d => {
                const Icon = deviceConfig[d].icon;
                return (
                  <button key={d} onClick={() => setDevice(d)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${device === d ? "" : "text-muted-foreground hover:text-foreground/70"}`}
                    style={device === d ? { backgroundColor: `${project.color}15`, color: project.color, boxShadow: `0 0 0 1px ${project.color}25` } : {}}>
                    <Icon className="w-3.5 h-3.5" />
                    {deviceConfig[d].label}
                  </button>
                );
              })}
            </div>

            {/* Demo + info panel */}
            <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 360px" }}>
              {/* Device frame */}
              <div className="relative flex items-start justify-center py-8 overflow-x-auto rounded-2xl border border-border bg-secondary/30" style={{ scrollbarWidth: "none", minHeight: 500 }}>
                <div className="absolute inset-0 pointer-events-none rounded-2xl"
                  style={{ background: `radial-gradient(ellipse 60% 50% at 50% 40%, ${project.color}08 0%, transparent 70%)` }} />
                <motion.div key={device} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                  {renderFrame(renderDemo())}
                </motion.div>
              </div>

              {/* Info panel */}
              <div className="sticky top-24 flex flex-col gap-3" style={{ maxHeight: "calc(100vh - 120px)" }}>
                {/* Annotation card */}
                {activeAnnotation && (
                  <motion.div key={activeAnnotation.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl p-4 border flex-shrink-0"
                    style={{ backgroundColor: `${project.color}08`, borderColor: `${project.color}25` }}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Info className="w-3.5 h-3.5 flex-shrink-0" style={{ color: project.color }} />
                        <span className="text-[12px] font-bold text-foreground">{activeAnnotation.label}</span>
                      </div>
                      <button onClick={() => setActiveHotspot(null)} className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed pl-5">{activeAnnotation.description}</p>
                  </motion.div>
                )}

                {/* Panel card */}
                <div className="flex-1 rounded-xl border border-border bg-card flex flex-col overflow-hidden min-h-0">
                  <div className="flex border-b border-border flex-shrink-0">
                    {(["info", "log"] as const).map(tab => (
                      <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-3 text-xs font-semibold transition-colors ${activeTab === tab ? "" : "text-muted-foreground hover:text-foreground/70"}`}
                        style={activeTab === tab ? { borderBottom: `2px solid ${project.color}`, color: project.color } : { borderBottom: "2px solid transparent" }}>
                        {tab === "info" ? "프로젝트 정보" : "API 로그"}
                        {tab === "log" && logs.length > 0 && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                            style={{ backgroundColor: `${project.color}20`, color: project.color }}>{logs.length}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {activeTab === "info" ? (
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 min-h-0" style={{ scrollbarWidth: "none" }}>
                      {/* Demo credentials */}
                      {project.demoCredentials?.some(c => c.value) && (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">데모 계정</p>
                          <div className="bg-secondary rounded-lg p-3 space-y-1.5 font-mono">
                            {project.demoCredentials.filter(c => c.value).map(cred => (
                              <div key={cred.label} className="flex items-center justify-between">
                                <span className="text-[10px] text-muted-foreground">{cred.label}</span>
                                <span className="text-[10px] text-foreground font-semibold">{cred.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Tech stack */}
                      {project.tech.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">기술 스택</p>
                          <div className="flex flex-wrap gap-1.5">
                            {project.tech.map(t => (
                              <span key={t} className="px-2.5 py-1 rounded-lg border border-border text-[10px] font-medium text-muted-foreground bg-secondary">{t}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Role */}
                      {project.role && (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">역할</p>
                          <p className="text-sm font-semibold text-foreground">{project.role}</p>
                        </div>
                      )}

                      {/* Hotspot notes */}
                      {project.hotspots.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">구현 노트</p>
                          <div className="space-y-2">
                            {project.hotspots.map((h, i) => (
                              <button key={h.id} onClick={() => handleHotspotClick(h.id)}
                                className="w-full text-left p-3 rounded-lg border border-border hover:border-foreground/15 transition-all group"
                                style={activeHotspot === h.id ? { borderColor: `${project.color}30`, backgroundColor: `${project.color}06` } : {}}>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="w-4 h-4 rounded-full border text-[9px] font-bold flex items-center justify-center flex-shrink-0"
                                    style={{ borderColor: project.color, color: project.color }}>{i + 1}</span>
                                  <span className="text-[11px] font-semibold text-foreground">{h.label}</span>
                                  <ArrowUpRight className="w-3 h-3 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <p className="text-[10px] text-muted-foreground leading-relaxed pl-6 line-clamp-2">{h.description}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* No URL state */}
                      {!hasLiveUrl && (
                        <div className="rounded-xl border border-dashed border-border p-4 text-center">
                          <Globe className="w-6 h-6 text-muted-foreground/40 mx-auto mb-2" />
                          <p className="text-[11px] text-muted-foreground mb-3">라이브 URL을 등록하면 방문자가 실제 사이트를 체험할 수 있어요</p>
                          <button onClick={() => setEditingProject(project)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white mx-auto transition-all hover:opacity-90"
                            style={{ backgroundColor: project.color }}>
                            <Pencil className="w-3 h-3" />URL 등록
                          </button>
                        </div>
                      )}

                      {/* Links */}
                      {(project.github || project.liveUrl) && (
                        <div className="flex gap-2">
                          {project.github && (
                            <a href={project.github} target="_blank" rel="noopener noreferrer"
                              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                              <Github className="w-3.5 h-3.5" />GitHub
                            </a>
                          )}
                          {project.liveUrl && (
                            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[11px] font-bold text-white transition-all hover:opacity-90"
                              style={{ backgroundColor: project.color }}>
                              <ExternalLink className="w-3.5 h-3.5" />Live Demo
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 min-h-0">
                      <LogPanel entries={logs} color={project.color} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            </>}
          </main>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-border px-8 py-5 mt-12">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground font-mono">등록된 프로젝트 {projects.length}개 · 모든 데이터는 서버에 저장됩니다</p>
          <p className="text-[11px] text-muted-foreground">Built with React + Tailwind</p>
        </div>
      </footer>

      {/* ── Project modal ── */}
      {editingProject !== null && (
        <ProjectModal
          project={editingProject === "new" ? null : editingProject}
          onSave={handleSaveProject}
          onDelete={editingProject !== "new" ? handleDeleteProject : undefined}
          onClose={() => setEditingProject(null)}
        />
      )}

      {/* ── About Me modal ── */}
      {editingAbout && (
        <AboutMeModal
          about={about}
          onSave={data => { setAbout(data); setEditingAbout(false); }}
          onClose={() => setEditingAbout(false)}
        />
      )}
    </div>
  );
}
