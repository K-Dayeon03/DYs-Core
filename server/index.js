import express from 'express';
import cors from 'cors';
import { projectsDB, aboutDB } from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

// ─── Default project seed ─────────────────────────────────────────────────────

const SEED_PROJECTS = [
  {
    id: 'aria',
    name: 'Aria AI',
    tagline: 'RAG 파이프라인 기반 대화형 AI 플랫폼 · 스트리밍 응답',
    category: 'ai-ml',
    tech: ['Next.js 14', 'OpenAI API', 'Pinecone', 'PostgreSQL', 'Redis'],
    role: 'Full-stack + ML Infra',
    github: '',
    liveUrl: '',
    preferred: 'phone',
    color: '#2563EB',
    demoCredentials: [
      { label: 'Email', value: 'demo@aria.ai' },
      { label: 'Password', value: 'demo1234' },
    ],
    hotspots: [
      { id: 'h1', x: 50, y: 84, label: '스트리밍 입력', description: 'WebSocket으로 토큰을 실시간 스트리밍(~60 tok/s). WS 실패 시 SSE fallback. p95 지연시간 < 200ms.' },
      { id: 'h2', x: 78, y: 18, label: 'RAG 검색', description: 'Pinecone에서 Top-5 임베딩 검색 (cosine sim ≥ 0.78). 컨텍스트 윈도우 128k tokens.' },
    ],
    logs: [
      { method: 'POST', endpoint: '/api/v1/chat/complete', status: 200, time: 423, response: '{ "id": "msg_01Xk", "tokens": 142, "model": "gpt-4o-mini" }' },
      { method: 'GET', endpoint: '/api/v1/vectors/query', status: 200, time: 67, response: '{ "results": 5, "top_score": 0.91, "ns": "aria-prod" }' },
      { method: 'POST', endpoint: '/api/v1/auth/verify', status: 200, time: 31, response: '{ "valid": true, "uid": "demo_42", "plan": "pro" }' },
    ],
  },
  {
    id: 'ledger',
    name: 'Ledger',
    tagline: 'TimescaleDB 기반 실시간 SaaS 재무 분석 대시보드',
    category: 'dashboard',
    tech: ['React', 'FastAPI', 'TimescaleDB', 'Kafka', 'AWS Lambda'],
    role: 'Lead Frontend + API 설계',
    github: '',
    liveUrl: '',
    preferred: 'desktop',
    color: '#7C3AED',
    demoCredentials: [
      { label: 'Email', value: 'admin@ledger.io' },
      { label: 'Password', value: 'demo1234' },
    ],
    hotspots: [
      { id: 'h1', x: 62, y: 38, label: '실시간 매출 차트', description: 'TimescaleDB 1h 집계. WebSocket 구독으로 30초마다 갱신. 99.98% uptime SLA.' },
      { id: 'h2', x: 12, y: 55, label: 'RBAC 사이드바', description: 'Admin=전체 조직, Member=소속 팀만. JWT claims 클라이언트 디코딩, 서버에서 scope 재검증.' },
    ],
    logs: [
      { method: 'GET', endpoint: '/api/v2/metrics/revenue', status: 200, time: 89, response: '{ "total": 84200, "change": "+12.3%", "period": "2024-08" }' },
      { method: 'WS', endpoint: 'ws://live.ledger.io/subscribe', status: 101, time: 12, response: '{ "event": "connected", "channel": "metrics-live" }' },
      { method: 'GET', endpoint: '/api/v2/transactions', status: 200, time: 45, response: '{ "count": 247, "cursor": "txn_abc123" }' },
    ],
  },
  {
    id: 'nomad',
    name: 'Nomad',
    tagline: 'NLP 자연어 검색 + Stripe 3D Secure 결제 여행 플랫폼',
    category: 'mobile',
    tech: ['React Native', 'Node.js', 'Stripe', 'Google Maps API', 'MongoDB'],
    role: 'Full-stack + 모바일',
    github: '',
    liveUrl: '',
    preferred: 'phone',
    color: '#EA580C',
    demoCredentials: [
      { label: 'Email', value: 'demo@nomad.app' },
      { label: 'Password', value: 'demo1234' },
    ],
    hotspots: [
      { id: 'h1', x: 50, y: 22, label: 'NLP 검색', description: '"유럽 해변 80만원 이하" → GPT-4 function calling으로 {region:EU, budget:800, type:beach} 추출.' },
      { id: 'h2', x: 82, y: 72, label: 'Stripe 결제', description: '3D Secure 2.0. 멱등성 키로 중복 결제 방지. 예약 webhook → Kafka → 이메일 서비스.' },
    ],
    logs: [
      { method: 'POST', endpoint: '/api/v1/search/nlp', status: 200, time: 312, response: '{ "intent": "beach_trip", "filters": { "budget": 800, "region": "EU" } }' },
      { method: 'GET', endpoint: '/api/v1/destinations', status: 200, time: 56, response: '{ "count": 23, "featured": ["Santorini", "Algarve"] }' },
      { method: 'POST', endpoint: '/api/v1/bookings/confirm', status: 201, time: 891, response: '{ "booking_id": "bk_789xyz", "status": "confirmed" }' },
    ],
  },
];

if (projectsDB.count() === 0) {
  for (const p of SEED_PROJECTS) {
    projectsDB.create(p);
  }
}

// ─── Projects ─────────────────────────────────────────────────────────────────

app.get('/api/projects', (_req, res) => {
  res.json(projectsDB.getAll());
});

app.post('/api/projects', (req, res) => {
  const id = `project-${Date.now()}`;
  const created = projectsDB.create({ id, ...req.body });
  res.status(201).json(created);
});

app.put('/api/projects/:id', (req, res) => {
  const updated = projectsDB.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

app.delete('/api/projects/:id', (req, res) => {
  projectsDB.delete(req.params.id);
  res.status(204).end();
});

// ─── About ────────────────────────────────────────────────────────────────────

app.get('/api/about', (_req, res) => {
  res.json(aboutDB.get());
});

app.put('/api/about', (req, res) => {
  res.json(aboutDB.update(req.body));
});

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`Backend running → http://localhost:${PORT}`));
