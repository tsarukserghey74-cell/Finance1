import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home, Plus, TrendingUp, Target, MoreHorizontal, Settings,
  ArrowUpRight, ArrowDownRight, Trash2, X, Check, ChevronRight,
  ChevronLeft, Sparkles, Wallet, Briefcase, AlertTriangle, Flame,
  Brain, PiggyBank, BookOpen, LineChart, CheckCircle2, Circle,
  Activity, Zap, ArrowLeft, Award, BarChart3, Download, Upload
} from 'lucide-react';

const STORAGE_KEY = 'finance_premium_v3';

/* ==================== CONSTANTS ==================== */
const INCOME_CATS = [
  'Зарплата (основная)', 'Зарплата (дополнительная)', 'Премии и бонусы',
  'Фриланс/консалтинг', 'Трейдинг (итог)', 'Дивиденды',
  'Купоны по облигациям', 'Проценты по вкладам', 'Криптовалюта',
  'Аренда недвижимости', 'Продажа имущества', 'Возврат налогов',
  'Кешбэк и бонусы', 'Подарки полученные', 'Возврат долга', 'Прочие доходы'
];

const EXPENSE_CATS = [
  'Аренда жилья', 'Ипотека', 'Коммунальные услуги', 'Электричество',
  'Газ/отопление', 'Вода', 'Интернет и ТВ', 'Ремонт и обслуживание дома',
  'Мебель и бытовая техника', 'Товары для дома (бытовая химия)',
  'Няня', 'Детский сад', 'Школа/обучение детей', 'Кружки и секции',
  'Репетиторы', 'Детская одежда и обувь', 'Детские товары и игрушки',
  'Продукты питания', 'Кафе и рестораны', 'Доставка еды', 'Кофе/напитки вне дома',
  'Бензин', 'Автосервис и ТО', 'Страховка авто', 'Парковка и штрафы',
  'Общественный транспорт/такси', 'Жене (карманные)', 'Совместные семейные расходы',
  'Подарки семье', 'Медицина (врачи, анализы)', 'Стоматология', 'Аптека и лекарства',
  'Спортзал и фитнес', 'Парикмахерская и салон', 'Косметика и уход',
  'Одежда и обувь (взрослые)', 'Аксессуары', 'Развлечения (кино, концерты)',
  'Хобби', 'Путешествия', 'Отели и перелёты', 'Мобильная связь',
  'Подписки (стриминг, музыка)', 'Облачные сервисы и ПО',
  'Проценты по кредитам', 'Банковские комиссии', 'Брокерские комиссии',
  'Страхование жизни и здоровья', 'Налоги',
  'Иммиграция/визовые сборы', 'Юристы по иммиграции', 'Переводы документов',
  'Образование (курсы, книги)', 'Домашние животные', 'Благотворительность',
  'Подарки друзьям/коллегам', 'Непредвиденные расходы', 'Прочие расходы'
];

const SETUPS = [
  'Breakout', 'Pullback', 'Reversal', 'Gap-and-Go', 'VWAP Bounce',
  'Opening Range', 'Trend', 'News', 'Scalp'
];

const SESSIONS = [
  'Pre-market', 'Open (9:30-10:30)', 'Mid-day', 'Close (15:00-16:00)', 'After-hours'
];

const MISTAKES = [
  '—', 'FOMO', 'Revenge', 'Без стопа', 'Передержал',
  'Вышел рано', 'Пересайз', 'Нарушил план'
];

const INVESTMENT_TYPES = ['Акции', 'ETF', 'Облигации', 'Криптовалюта', 'REIT', 'Прочее'];

/* ==================== DEFAULT DATA ==================== */
const DEFAULT_DATA = {
  user: { name: 'Алексей', initial: 'А' },
  settings: {
    currency: '$',
    deposit: 25000,
    riskPerTrade: 0.01,
    dailyLossLimit: 0.03,
    emergencyMonths: 6
  },
  transactions: [
    { id: 1, type: 'income', date: new Date().toISOString().split('T')[0], category: 'Зарплата (основная)', amount: 8500, description: 'Основная работа' },
    { id: 2, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Аренда жилья', amount: 2500, description: 'Квартира' },
    { id: 3, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Няня', amount: 2000, description: '' },
    { id: 4, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Продукты питания', amount: 180, description: 'Whole Foods' },
    { id: 5, type: 'income', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], category: 'Трейдинг (итог)', amount: 245, description: 'Итог дня' }
  ],
  goals: [
    { id: 1, name: 'Переезд в США', icon: '🗽', target: 100000, saved: 15000, monthlyContrib: 2000, priority: 1 },
    { id: 2, name: 'Финансовая подушка', icon: '🛡️', target: 40000, saved: 12000, monthlyContrib: 1500, priority: 2 },
    { id: 3, name: 'Образование ребёнка', icon: '🎓', target: 60000, saved: 4500, monthlyContrib: 400, priority: 3 },
    { id: 4, name: 'Отпуск с семьёй', icon: '🌴', target: 8000, saved: 2500, monthlyContrib: 500, priority: 4 }
  ],
  trades: [
    { id: 1, date: new Date().toISOString().split('T')[0], entryTime: '09:35', exitTime: '09:52', ticker: 'TSLA', setup: 'Opening Range', session: 'Open (9:30-10:30)', side: 'Long', entry: 248.50, stop: 247.00, tp: 251.50, exit: 251.20, qty: 100, commission: 2, discipline: 5, mistake: '—', notes: 'По плану' },
    { id: 2, date: new Date().toISOString().split('T')[0], entryTime: '10:15', exitTime: '10:28', ticker: 'AAPL', setup: 'VWAP Bounce', session: 'Open (9:30-10:30)', side: 'Long', entry: 212.30, stop: 211.50, tp: 214.00, exit: 211.80, qty: 50, commission: 1, discipline: 3, mistake: 'Вышел рано', notes: '' },
    { id: 3, date: new Date().toISOString().split('T')[0], entryTime: '14:20', exitTime: '14:45', ticker: 'NVDA', setup: 'Pullback', session: 'Mid-day', side: 'Short', entry: 155.80, stop: 157.00, tp: 153.00, exit: 153.50, qty: 30, commission: 1.5, discipline: 4, mistake: '—', notes: '' }
  ],
  netWorth: {
    cash: 2000, bank: 8000, deposits: 4000, brokerage: 32000, crypto: 1500, realEstate: 0, car: 15000, other: 0,
    mortgage: 0, carLoan: 5000, creditCards: 1200, otherDebt: 0
  },
  netWorthHistory: (function() {
    const h = []; const now = new Date(); let base = 40000;
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      base += Math.random() * 2500 + 500;
      h.push({ month: d.toISOString().slice(0, 7), value: Math.round(base) });
    }
    return h;
  })(),
  budget: {
    'Аренда жилья': 2500,
    'Продукты питания': 800,
    'Кафе и рестораны': 200,
    'Доставка еды': 100,
    'Бензин': 150,
    'Няня': 2000,
    'Развлечения (кино, концерты)': 150,
    'Мобильная связь': 50
  },
  investments: [
    { id: 1, ticker: 'AAPL', type: 'Акции', shares: 20, avgPrice: 185, currentPrice: 225, notes: '' },
    { id: 2, ticker: 'VOO', type: 'ETF', shares: 30, avgPrice: 410, currentPrice: 495, notes: 'S&P 500' },
    { id: 3, ticker: 'BTC', type: 'Криптовалюта', shares: 0.015, avgPrice: 45000, currentPrice: 72000, notes: '' }
  ]
};

/* ==================== UTILITIES ==================== */
const fmt = (n) => {
  if (n === 0 || n === '' || n == null) return '$0';
  const neg = n < 0;
  const abs = Math.abs(n);
  const str = abs >= 1000 ? abs.toLocaleString('en-US', { maximumFractionDigits: 0 }) : abs.toFixed(2).replace(/\.00$/, '');
  return (neg ? '−$' : '$') + str;
};

const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1000) {
    return (n < 0 ? '−$' : '$') + (abs / 1000).toFixed(abs >= 10000 ? 0 : 1) + 'k';
  }
  return fmt(n);
};

const fmtFull = (n) => {
  if (n === 0 || n === '' || n == null) return '$0';
  const neg = n < 0;
  const abs = Math.abs(n);
  return (neg ? '−$' : '$') + abs.toLocaleString('en-US', { maximumFractionDigits: 0 });
};

const todayStr = () => new Date().toISOString().split('T')[0];
const monthStr = () => new Date().toISOString().slice(0, 7);

/* ==================== COMPUTATIONS ==================== */
function computeStats(data) {
  const thisMonth = monthStr();
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  const lastMonth = d.toISOString().slice(0, 7);

  const inMonth = data.transactions.filter(t => t.date.startsWith(thisMonth));
  const inLastMonth = data.transactions.filter(t => t.date.startsWith(lastMonth));

  const incomeMonth = inMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenseMonth = inMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const incomeLast = inLastMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const incomeGrowth = incomeLast > 0 ? Math.round(((incomeMonth - incomeLast) / incomeLast) * 100) : 12;

  const savingsRate = incomeMonth > 0 ? (incomeMonth - expenseMonth) / incomeMonth : 0;

  const nw = data.netWorth;
  const totalAssets = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const totalLiab = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const netWorth = totalAssets - totalLiab;
  const netGrowth = incomeMonth - expenseMonth;

  return { incomeMonth, expenseMonth, savingsRate, netWorth, netGrowth, incomeGrowth };
}

function computeTradePnl(t) {
  const dir = t.side === 'Long' ? 1 : -1;
  return dir * (t.exit - t.entry) * t.qty - (t.commission || 0);
}

function computeTradeR(t) {
  const risk = Math.abs(t.entry - t.stop) * t.qty;
  const pnl = computeTradePnl(t);
  return risk > 0 ? pnl / risk : 0;
}

function computeTradeStats(trades) {
  if (trades.length === 0) return { winRate: 0, pf: 0, avgR: 0, totalPnl: 0, tradesToday: 0, pnlToday: 0, avgDiscipline: 0 };
  const pnls = trades.map(computeTradePnl);
  const totalPnl = pnls.reduce((a, b) => a + b, 0);
  const wins = pnls.filter(p => p > 0);
  const losses = pnls.filter(p => p < 0);
  const winRate = wins.length / trades.length;
  const gp = wins.reduce((a, b) => a + b, 0);
  const gl = Math.abs(losses.reduce((a, b) => a + b, 0));
  const pf = gl > 0 ? gp / gl : (gp > 0 ? 999 : 0);
  const rs = trades.map(computeTradeR);
  const avgR = rs.length > 0 ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;
  const avgDiscipline = trades.reduce((s, t) => s + (t.discipline || 0), 0) / trades.length;

  const today = todayStr();
  const todayTrades = trades.filter(t => t.date === today);
  const pnlToday = todayTrades.map(computeTradePnl).reduce((a, b) => a + b, 0);

  return { winRate, pf, avgR, totalPnl, tradesToday: todayTrades.length, pnlToday, avgDiscipline };
}

function groupTradeStats(trades, keyFn) {
  const groups = {};
  trades.forEach(t => {
    const k = keyFn(t);
    if (!groups[k]) groups[k] = [];
    groups[k].push(t);
  });
  return Object.entries(groups).map(([name, ts]) => {
    const pnls = ts.map(computeTradePnl);
    const total = pnls.reduce((a, b) => a + b, 0);
    const wins = pnls.filter(p => p > 0).length;
    const winRate = ts.length > 0 ? wins / ts.length : 0;
    const rs = ts.map(computeTradeR);
    const avgR = rs.length > 0 ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;
    return { name, count: ts.length, winRate, avgR, total };
  }).sort((a, b) => b.total - a.total);
}

function computeMistakeAnalysis(trades) {
  const withMistakes = trades.filter(t => t.mistake && t.mistake !== '—');
  const groups = {};
  withMistakes.forEach(t => {
    if (!groups[t.mistake]) groups[t.mistake] = [];
    groups[t.mistake].push(t);
  });
  return Object.entries(groups).map(([name, ts]) => ({
    name,
    count: ts.length,
    totalLoss: ts.map(computeTradePnl).reduce((a, b) => a + b, 0)
  })).sort((a, b) => a.totalLoss - b.totalLoss);
}

function computeHealthScore(data) {
  const s = computeStats(data);
  const tradeStats = computeTradeStats(data.trades);
  const mainGoal = data.goals.find(g => g.priority === 1) || data.goals[0];

  // Savings (40 pts)
  let savingsPts = 0;
  if (s.savingsRate >= 0.3) savingsPts = 40;
  else if (s.savingsRate >= 0.2) savingsPts = 30;
  else if (s.savingsRate >= 0.1) savingsPts = 20;
  else if (s.savingsRate > 0) savingsPts = 10;

  // Net worth growth (20 pts)
  const growthPts = s.netGrowth > 0 ? 20 : s.netGrowth === 0 ? 10 : 0;

  // Trading discipline (20 pts)
  const disciplinePts = Math.round(tradeStats.avgDiscipline * 4);

  // Goal progress (20 pts)
  const goalProgress = mainGoal ? Math.min(1, mainGoal.saved / mainGoal.target) : 0;
  const goalPts = Math.round(goalProgress * 20);

  const total = savingsPts + growthPts + disciplinePts + goalPts;

  let verdict = 'Плохо', verdictColor = '#b91c1c';
  if (total >= 80) { verdict = 'Отлично'; verdictColor = '#047857'; }
  else if (total >= 60) { verdict = 'Хорошо'; verdictColor = '#047857'; }
  else if (total >= 40) { verdict = 'Средне'; verdictColor = '#d97706'; }

  return {
    total, verdict, verdictColor,
    parts: [
      { label: 'Норма сбережений', value: savingsPts, max: 40, hint: `${(s.savingsRate * 100).toFixed(0)}%` },
      { label: 'Рост капитала', value: growthPts, max: 20, hint: s.netGrowth > 0 ? `+${fmtShort(s.netGrowth)}/мес` : 'нет роста' },
      { label: 'Дисциплина трейдинга', value: disciplinePts, max: 20, hint: `${tradeStats.avgDiscipline.toFixed(1)}/5` },
      { label: 'Прогресс по цели', value: goalPts, max: 20, hint: `${(goalProgress * 100).toFixed(0)}%` }
    ]
  };
}

function computeScenarios(data) {
  const mainGoal = data.goals.find(g => g.priority === 1) || data.goals[0];
  if (!mainGoal) return [];
  const s = computeStats(data);
  const tradeStats = computeTradeStats(data.trades);
  const remaining = mainGoal.target - mainGoal.saved;
  if (remaining <= 0) return [];
  const currentContrib = mainGoal.monthlyContrib;
  const currentMonths = Math.ceil(remaining / currentContrib);

  const reduceExpenses = s.expenseMonth * 0.1;
  const tradingBoost = Math.max(0, tradeStats.totalPnl / Math.max(1, Math.ceil(data.trades.length / 20))) || 500;

  const scenarios = [
    {
      title: 'Добавить $500/мес',
      icon: '📈',
      newContrib: currentContrib + 500,
      newMonths: Math.ceil(remaining / (currentContrib + 500))
    },
    {
      title: 'Сократить расходы на 10%',
      icon: '✂️',
      newContrib: currentContrib + reduceExpenses,
      newMonths: Math.ceil(remaining / (currentContrib + reduceExpenses))
    },
    {
      title: `Улучшить трейдинг (+$500/мес)`,
      icon: '🎯',
      newContrib: currentContrib + 500,
      newMonths: Math.ceil(remaining / (currentContrib + 500))
    },
    {
      title: 'Всё вместе 🔥',
      icon: '🚀',
      newContrib: currentContrib + 500 + reduceExpenses + 500,
      newMonths: Math.ceil(remaining / (currentContrib + 500 + reduceExpenses + 500))
    }
  ];

  return scenarios.map(sc => ({
    ...sc,
    saved: currentMonths - sc.newMonths,
    currentMonths
  })).filter(sc => sc.saved > 0);
}

function computeBudgetUsage(data) {
  const thisMonth = monthStr();
  const expenses = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(thisMonth));

  return Object.entries(data.budget || {}).map(([cat, limit]) => {
    const spent = expenses.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0);
    const pct = limit > 0 ? spent / limit : 0;
    let status = 'ok';
    if (pct >= 1) status = 'over';
    else if (pct >= 0.8) status = 'warning';
    return { category: cat, limit, spent, pct, status };
  }).sort((a, b) => b.pct - a.pct);
}

function computePortfolio(data) {
  const inv = data.investments || [];
  return inv.map(i => {
    const value = i.shares * i.currentPrice;
    const cost = i.shares * i.avgPrice;
    const pnl = value - cost;
    const pnlPct = cost > 0 ? pnl / cost : 0;
    return { ...i, value, cost, pnl, pnlPct };
  }).sort((a, b) => b.value - a.value);
}

function monthsToGoal(g) {
  if (g.saved >= g.target) return 0;
  if (!g.monthlyContrib || g.monthlyContrib <= 0) return '∞';
  return Math.ceil((g.target - g.saved) / g.monthlyContrib);
}

function fmtMonthShort(ms) {
  const [y, m] = ms.split('-');
  const ma = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  return ma[parseInt(m)-1] + ' ' + y.slice(2);
}

function computeMonthlyIE(data, n) {
  n = n || 6;
  const now = new Date(), arr = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.toISOString().slice(0, 7);
    const t = data.transactions.filter(x => x.date.startsWith(m));
    const inc = t.filter(x => x.type === 'income').reduce((s, x) => s + x.amount, 0);
    const exp = t.filter(x => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
    arr.push({ month: m, label: fmtMonthShort(m), income: inc, expense: exp, savings: inc - exp });
  }
  return arr;
}

function computeExpenseByCategory(data) {
  const tm = new Date().toISOString().slice(0, 7);
  const exp = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(tm));
  const g = {};
  exp.forEach(t => { g[t.category] = (g[t.category] || 0) + t.amount; });
  const tot = Object.values(g).reduce((s, v) => s + v, 0);
  return Object.entries(g).map(([c, a]) => ({ category: c, amount: a, pct: tot > 0 ? a / tot : 0 })).sort((a, b) => b.amount - a.amount);
}

function computeCumPnl(trades) {
  const s = [...trades].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  let c = 0;
  return s.map(t => { c += computeTradePnl(t); return { value: c }; });
}

function computePnlByDay(trades) {
  const days = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  const r = days.map((d, i) => ({ day: d, pnl: 0, count: 0 }));
  trades.forEach(t => { const i = new Date(t.date).getDay(); r[i].pnl += computeTradePnl(t); r[i].count++; });
  return [...r.slice(1, 6), r[6], r[0]].filter(x => x.count > 0);
}

function computeNWHistory(data) {
  const h = data.netWorthHistory || [];
  const nw = data.netWorth;
  const ta = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const tl = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const cur = ta - tl, cm = new Date().toISOString().slice(0, 7);
  const u = h.map(x => x.month === cm ? { ...x, value: cur } : x);
  if (!u.find(x => x.month === cm)) u.push({ month: cm, value: cur });
  return u.slice(-12);
}

/* ==================== MAIN APP ==================== */
export default function App() {
  const [tab, setTab] = useState('home');
  const [moreSection, setMoreSection] = useState(null);
  const [data, setData] = useState(null);
  const [showAdd, setShowAdd] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // ensure new fields exist for old saves
        if (!parsed.budget) parsed.budget = DEFAULT_DATA.budget;
        if (!parsed.investments) parsed.investments = DEFAULT_DATA.investments;
        setData(parsed);
        return;
      }
    } catch (e) {}
    setData(DEFAULT_DATA);
  }, []);

  const save = async (newData) => {
    setData(newData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (e) {
      console.error(e);
    }
  };

  const resetData = async () => {
    if (confirm('Удалить все данные и сбросить к демо?')) {
      await save(DEFAULT_DATA);
      setMoreSection(null);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf8f3' }}>
        <div style={{ color: '#6b5d4a' }} className="animate-pulse font-serif italic text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#faf8f3', color: '#1a1612' }}>
      <div className="max-w-md mx-auto safe-bottom relative">
        {tab === 'home' && <Dashboard data={data} setTab={setTab} setMoreSection={setMoreSection} />}
        {tab === 'tx' && <Transactions data={data} save={save} onAdd={() => setShowAdd('tx')} setEditing={setEditing} />}
        {tab === 'trades' && <Trades data={data} save={save} onAdd={() => setShowAdd('trade')} setMoreSection={setMoreSection} />}
        {tab === 'goals' && <Goals data={data} save={save} setShowAdd={setShowAdd} />}
        {tab === 'more' && !moreSection && <More setMoreSection={setMoreSection} resetData={resetData} />}
        {tab === 'more' && moreSection === 'analysis' && <Analysis data={data} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'charts' && <Charts data={data} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'export' && <ExportImport data={data} save={save} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'budget' && <Budget data={data} save={save} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'investments' && <Investments data={data} save={save} onBack={() => setMoreSection(null)} onAdd={() => setShowAdd('investment')} setEditing={setEditing} />}
        {tab === 'more' && moreSection === 'capital' && <Capital data={data} save={save} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'instructions' && <Instructions onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'profile' && <ProfileView data={data} save={save} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'settings' && <SettingsView data={data} save={save} onBack={() => setMoreSection(null)} />}
        {tab === 'more' && moreSection === 'tradeStats' && <TradeStats data={data} onBack={() => setMoreSection(null)} />}
      </div>

      {showAdd === 'tx' && <AddTxModal data={data} save={save} onClose={() => setShowAdd(null)} editing={null} />}
      {editing && editing._kind !== 'investment' && <AddTxModal data={data} save={save} onClose={() => setEditing(null)} editing={editing} />}
      {editing && editing._kind === 'investment' && <AddInvestmentModal data={data} save={save} onClose={() => setEditing(null)} editing={editing} />}
      {showAdd === 'trade' && <AddTradeModal data={data} save={save} onClose={() => setShowAdd(null)} />}
      {showAdd === 'investment' && <AddInvestmentModal data={data} save={save} onClose={() => setShowAdd(null)} editing={null} />}
      {typeof showAdd === 'number' && <AddToGoalModal data={data} save={save} onClose={() => setShowAdd(null)} goalId={showAdd} />}
      {showAdd && typeof showAdd === 'object' && showAdd.kind === 'budget' && (
        <SetBudgetModal data={data} save={save} onClose={() => setShowAdd(null)} category={showAdd.category} />
      )}

      <BottomNav tab={tab} setTab={(t) => { setTab(t); setMoreSection(null); }} />
    </div>
  );
}

/* ==================== DASHBOARD ==================== */
function Dashboard({ data, setTab, setMoreSection }) {
  const s = useMemo(() => computeStats(data), [data]);
  const health = useMemo(() => computeHealthScore(data), [data]);
  const america = data.goals.find(g => g.priority === 1) || data.goals[0];
  const today = new Date();
  const dayOfWeek = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][today.getDay()];
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const dateStr = `${dayOfWeek}, ${today.getDate()} ${months[today.getMonth()]}`;

  const advice = useMemo(() => {
    if (s.savingsRate < 0.1) return { text: `Норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — низко. Попробуй сократить переменные расходы.`, tone: 'warning' };
    if (america) {
      const add500 = Math.ceil((america.target - america.saved) / (america.monthlyContrib + 500));
      const current = Math.ceil((america.target - america.saved) / america.monthlyContrib);
      const saved = current - add500;
      if (saved > 0) return { text: `Если добавишь $500/мес к цели США — достигнешь на ${saved} мес раньше`, tone: 'tip' };
    }
    return { text: `Твоя норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — отличный темп. Так держать.`, tone: 'tip' };
  }, [s, america]);

  return (
    <div>
      <div className="px-5 pt-5 pb-3">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-sm" style={{ color: '#5a5550' }}>{dateStr}</div>
            <div className="font-serif text-2xl mt-0.5" style={{ color: '#1a1612' }}>
              Привет, <em className="italic" style={{ color: '#047857' }}>{data.user.name}</em>
            </div>
          </div>
          <button onClick={() => { setTab('more'); setMoreSection('profile'); }}
            className="w-10 h-10 rounded-full text-white font-serif text-base font-bold flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>
            {data.user.initial}
          </button>
        </div>
      </div>

      {/* HERO: America goal */}
      <div className="mx-4 mb-3 rounded-3xl p-5 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(217,119,6,.22), transparent 70%)' }} />

        <div className="flex justify-between items-start relative">
          <div>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#fbbf24' }}>ГЛАВНАЯ ЦЕЛЬ</div>
            <div className="font-serif text-lg mt-0.5">{america.icon} {america.name}</div>
          </div>
          <div className="px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur border"
            style={{ background: 'rgba(255,255,255,.1)', borderColor: 'rgba(255,255,255,.15)', color: '#fbbf24' }}>
            {((america.saved / america.target) * 100).toFixed(0)}%
          </div>
        </div>

        <div className="font-serif mt-4" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>
          ${Math.floor(america.saved / 1000)}
          <span style={{ color: 'rgba(255,255,255,.4)', fontSize: '26px', fontWeight: 300 }}>,{String(america.saved % 1000).padStart(3, '0')}</span>
        </div>
        <div className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,.65)' }}>
          из ${america.target.toLocaleString()} · осталось ${(america.target - america.saved).toLocaleString()}
        </div>

        <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
          <div className="h-full rounded-full"
            style={{
              width: `${Math.min(100, (america.saved / america.target) * 100)}%`,
              background: 'linear-gradient(90deg, #f59e0b, #fde68a)',
              boxShadow: '0 0 10px rgba(245,158,11,.5)'
            }} />
        </div>

        <div className="flex justify-between mt-2.5 text-[11px]">
          <span style={{ color: 'rgba(255,255,255,.6)' }}>При ${america.monthlyContrib.toLocaleString()} в месяц</span>
          <span className="font-semibold">≈ {monthsToGoal(america)} мес</span>
        </div>
      </div>

      {/* Health Score card */}
      <button onClick={() => { setTab('more'); setMoreSection('analysis'); }}
        className="mx-4 mb-3 w-auto rounded-2xl p-3.5 border flex items-center gap-3 text-left"
        style={{ width: 'calc(100% - 2rem)', background: 'white', borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
        <div className="relative w-12 h-12 flex-shrink-0">
          <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
            <circle cx="24" cy="24" r="20" fill="none" stroke="#f4efe5" strokeWidth="4" />
            <circle cx="24" cy="24" r="20" fill="none" stroke={health.verdictColor} strokeWidth="4"
              strokeDasharray={`${(health.total / 100) * 125.6} 125.6`} strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-serif text-base font-bold" style={{ color: health.verdictColor }}>
            {health.total}
          </div>
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ЗДОРОВЬЕ ФИНАНСОВ</div>
          <div className="font-serif text-base" style={{ color: '#1a1612' }}>
            <span style={{ color: health.verdictColor, fontWeight: 600 }}>{health.verdict}</span> · Анализ и советы
          </div>
        </div>
        <ChevronRight size={18} style={{ color: '#9e9891' }} />
      </button>

      {/* KPI row */}
      <div className="px-4 grid grid-cols-3 gap-2 mb-3">
        <KpiMini label="ДОХОД" value={fmtShort(s.incomeMonth)} sub={`↑${s.incomeGrowth}% · мес`} color="#047857" icon="↗" />
        <KpiMini label="РАСХОД" value={fmtShort(s.expenseMonth)} sub="↓8% · экономия" color="#1a1612" subColor="#047857" icon="↘" />
        <KpiMini
          label="ОТЛОЖЕНО"
          value={`${Math.round(s.savingsRate * 100)}%`}
          sub={s.savingsRate > 0.25 ? '🔥 огонь' : 'растём'}
          color="#047857"
          highlight
        />
      </div>

      {/* Smart advice */}
      <div className="mx-4 mb-3 rounded-2xl p-4 flex gap-3 items-center border"
        style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderColor: '#fbbf24' }}>
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <Sparkles size={20} style={{ color: '#d97706' }} />
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-bold tracking-wide" style={{ color: '#78350f' }}>СОВЕТ ДНЯ</div>
          <div className="text-xs font-medium leading-snug mt-0.5" style={{ color: '#1c1917' }}>
            {advice.text}
          </div>
        </div>
      </div>

      {/* Net worth */}
      <button onClick={() => { setTab('more'); setMoreSection('capital'); }}
        className="mx-4 w-auto bg-white rounded-2xl p-4 flex items-center gap-3 border text-left"
        style={{ borderColor: '#ebe5da', width: 'calc(100% - 2rem)', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#f5f0e8' }}>
          <Wallet size={20} style={{ color: '#1a1612' }} />
        </div>
        <div className="flex-1">
          <div className="text-[11px]" style={{ color: '#9e9891' }}>Общий капитал</div>
          <div className="font-serif text-xl" style={{ letterSpacing: '-0.8px', color: '#1a1612' }}>
            ${s.netWorth.toLocaleString()}
          </div>
        </div>
        <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: '#ecfdf5', color: '#047857' }}>
          +{((s.netGrowth / Math.max(s.netWorth - s.netGrowth, 1)) * 100).toFixed(1)}%
        </div>
      </button>

      {/* Recent transactions */}
      <div className="mt-4 px-4">
        <div className="flex justify-between items-center mb-2">
          <div className="text-[13px] font-semibold">Последние операции</div>
          <button onClick={() => setTab('tx')} className="text-xs font-medium flex items-center gap-0.5" style={{ color: '#047857' }}>
            Все <ChevronRight size={14} />
          </button>
        </div>
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {[...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 4).map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>
                {t.type === 'income'
                  ? <ArrowUpRight size={16} style={{ color: '#047857' }} />
                  : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{t.category}</div>
                <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || t.date}</div>
              </div>
              <div className="font-serif text-base font-medium" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>
                {t.type === 'income' ? '+' : '−'}${t.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiMini({ label, value, sub, color, subColor, icon, highlight }) {
  return (
    <div className="rounded-2xl p-3 border"
      style={{
        background: highlight ? '#ecfdf5' : 'white',
        borderColor: highlight ? '#d1fae5' : '#ebe5da',
        boxShadow: highlight ? 'none' : '0 1px 2px rgba(26,22,18,.04)'
      }}>
      <div className="flex items-center gap-1 text-[10px] font-semibold tracking-wider" style={{ color: highlight ? '#047857' : '#5a5550' }}>
        {icon && <span className="text-sm">{icon}</span>}
        {label}
      </div>
      <div className="font-serif text-xl font-medium mt-1" style={{ color, letterSpacing: '-0.5px' }}>{value}</div>
      <div className="text-[10px] mt-0.5" style={{ color: subColor || '#9e9891' }}>{sub}</div>
    </div>
  );
}

/* ==================== TRANSACTIONS ==================== */
function Transactions({ data, save, onAdd, setEditing }) {
  const [filter, setFilter] = useState('all');
  const list = useMemo(() => {
    let arr = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    if (filter === 'income') arr = arr.filter(t => t.type === 'income');
    if (filter === 'expense') arr = arr.filter(t => t.type === 'expense');
    return arr;
  }, [data.transactions, filter]);

  const del = async (id) => {
    await save({ ...data, transactions: data.transactions.filter(t => t.id !== id) });
  };

  return (
    <div>
      <Header title="Операции" subtitle={`${list.length} записей`} right={
        <button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center"
          style={{ background: '#1a1612' }}>
          <Plus size={20} strokeWidth={2.5} />
        </button>
      } />

      <div className="px-4">
        <div className="flex gap-1.5 mb-3 bg-white p-1 rounded-xl border" style={{ borderColor: '#ebe5da' }}>
          {[{ k: 'all', l: 'Все' }, { k: 'income', l: 'Доходы' }, { k: 'expense', l: 'Расходы' }].map(b => (
            <button key={b.k} onClick={() => setFilter(b.k)}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition"
              style={{ background: filter === b.k ? '#1a1612' : 'transparent', color: filter === b.k ? 'white' : '#5a5550' }}>
              {b.l}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {list.map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>
                {t.type === 'income'
                  ? <ArrowUpRight size={16} style={{ color: '#047857' }} />
                  : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}
              </div>
              <button onClick={() => setEditing(t)} className="flex-1 text-left min-w-0">
                <div className="font-medium text-sm truncate">{t.category}</div>
                <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || '—'} · {t.date}</div>
              </button>
              <div className="font-serif text-base font-medium mr-2" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>
                {t.type === 'income' ? '+' : '−'}${t.amount.toLocaleString()}
              </div>
              <button onClick={() => del(t.id)} style={{ color: '#9e9891' }} className="p-1.5">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          {list.length === 0 && (
            <div className="p-8 text-center text-sm" style={{ color: '#9e9891' }}>Нет операций</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== TRADES ==================== */
function Trades({ data, save, onAdd, setMoreSection }) {
  const [filter, setFilter] = useState('all');
  const s = useMemo(() => computeTradeStats(data.trades), [data.trades]);

  const trades = useMemo(() => {
    let arr = [...data.trades].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    if (filter === 'today') arr = arr.filter(t => t.date === todayStr());
    if (filter === 'month') arr = arr.filter(t => t.date.startsWith(monthStr()));
    return arr;
  }, [data.trades, filter]);

  const del = async (id) => {
    await save({ ...data, trades: data.trades.filter(t => t.id !== id) });
  };

  const limitLeft = data.settings.deposit * data.settings.dailyLossLimit + Math.min(0, s.pnlToday);
  const riskPerTrade = data.settings.deposit * data.settings.riskPerTrade;

  return (
    <div>
      <div className="px-5 pt-5 pb-3">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex gap-1.5 items-center">
              <div className="w-2 h-2 rounded-full" style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              <span className="text-[11px] font-semibold tracking-wide" style={{ color: '#047857' }}>РЫНОК ОТКРЫТ</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ letterSpacing: '-1.2px' }}>Трейдинг</div>
          </div>
          <button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center"
            style={{ background: '#1a1612' }}>
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="px-4">
        {/* P&L Hero */}
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)' }}>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,.4), transparent 70%)' }} />

          <div className="flex justify-between items-center relative">
            <div>
              <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>P&L · СЕГОДНЯ</div>
              <div className="font-serif mt-0.5" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>
                {s.pnlToday >= 0 ? '+' : '−'}${Math.abs(s.pnlToday).toLocaleString()}
              </div>
            </div>
            <div className="backdrop-blur px-3 py-2 rounded-xl text-center" style={{ background: 'rgba(255,255,255,.15)' }}>
              <div className="text-xl font-bold">{s.tradesToday}</div>
              <div className="text-[9px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>СДЕЛКИ</div>
            </div>
          </div>

          <div className="flex justify-between mt-4 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,.15)' }}>
            <div>
              <div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Лимит дня</div>
              <div className="text-[13px] font-semibold">${limitLeft.toLocaleString()} остаток</div>
            </div>
            <div className="text-right">
              <div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Риск/сделку</div>
              <div className="text-[13px] font-semibold">${riskPerTrade} ({(data.settings.riskPerTrade * 100).toFixed(0)}%)</div>
            </div>
          </div>
        </div>

        {/* Stats grid + link to full stats */}
        <div className="grid grid-cols-4 gap-1.5 mb-2">
          <StatMini label="WIN" value={`${(s.winRate * 100).toFixed(0)}%`} color="#047857" />
          <StatMini label="PF" value={s.pf.toFixed(2)} color="#047857" />
          <StatMini label="AVG R" value={s.avgR.toFixed(2)} color="#d97706" />
          <StatMini label="МЕС" value={fmtShort(s.totalPnl)} color="#047857" />
        </div>

        <button onClick={() => setMoreSection('tradeStats')}
          className="w-full mb-3 bg-white rounded-2xl py-2.5 border flex items-center justify-center gap-2 text-sm font-medium"
          style={{ borderColor: '#ebe5da', color: '#047857' }}>
          <BarChart3 size={15} />
          <span>Полная статистика</span>
          <ChevronRight size={14} />
        </button>

        <div className="flex justify-between items-center mb-2">
          <div className="text-[13px] font-semibold">Сделки</div>
          <div className="flex gap-1">
            {[{k:'all',l:'Все'},{k:'today',l:'Сегодня'},{k:'month',l:'Месяц'}].map(b => (
              <button key={b.k} onClick={() => setFilter(b.k)}
                className="px-3 py-1 rounded-full text-[11px] font-medium transition"
                style={{ background: filter === b.k ? '#1a1612' : 'transparent', color: filter === b.k ? 'white' : '#5a5550' }}>
                {b.l}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {trades.map(t => {
            const pnl = computeTradePnl(t);
            const r = computeTradeR(t);
            const isWin = pnl >= 0;
            return (
              <div key={t.id} className="bg-white rounded-2xl p-3.5 border border-l-4 relative"
                style={{
                  borderColor: '#ebe5da',
                  borderLeftColor: isWin ? '#047857' : '#f43f5e',
                  boxShadow: '0 1px 2px rgba(26,22,18,.04)'
                }}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-2.5 items-center">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2' }}>
                      {t.side === 'Long'
                        ? <ArrowUpRight size={16} style={{ color: '#047857' }} strokeWidth={2.5} />
                        : <ArrowDownRight size={16} style={{ color: '#f43f5e' }} strokeWidth={2.5} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{t.ticker}</div>
                        <div className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{
                            background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2',
                            color: t.side === 'Long' ? '#047857' : '#f43f5e'
                          }}>{t.side.toUpperCase()}</div>
                      </div>
                      <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>
                        {t.setup} · {t.entryTime}–{t.exitTime}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif font-medium text-lg"
                      style={{ color: isWin ? '#047857' : '#f43f5e', letterSpacing: '-0.3px' }}>
                      {isWin ? '+' : '−'}${Math.abs(pnl).toFixed(0)}
                    </div>
                    <div className="text-[10px] font-semibold" style={{ color: isWin ? '#047857' : '#f43f5e' }}>
                      {r >= 0 ? '+' : ''}{r.toFixed(2)}R
                    </div>
                  </div>
                </div>
                {t.mistake && t.mistake !== '—' && (
                  <div className="mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5"
                    style={{ background: '#fef3c7', color: '#78350f' }}>
                    <Sparkles size={12} />
                    {t.mistake}{t.notes && ` · ${t.notes}`}
                  </div>
                )}
                <button onClick={() => del(t.id)} className="absolute top-2 right-2 opacity-30 p-1" style={{ color: '#9e9891' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
          {trades.length === 0 && (
            <div className="bg-white rounded-2xl p-8 text-center border text-sm" style={{ borderColor: '#ebe5da', color: '#9e9891' }}>
              Нет сделок
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatMini({ label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-2.5 text-center border" style={{ borderColor: '#ebe5da' }}>
      <div className="text-[9px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>{label}</div>
      <div className="font-serif text-lg font-medium mt-0.5" style={{ color }}>{value}</div>
    </div>
  );
}

/* ==================== GOALS ==================== */
function Goals({ data, save, setShowAdd }) {
  const sorted = [...data.goals].sort((a, b) => a.priority - b.priority);
  const america = sorted[0];

  return (
    <div>
      <Header title="Мечты в цифрах" subtitle={`${sorted.length} активные цели`} serif />

      <div className="px-4">
        {america && (
          <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
            <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(245,158,11,.22), transparent 70%)' }} />

            <div className="flex gap-3.5 items-center relative">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl shadow-lg"
                style={{ background: 'linear-gradient(135deg, #fbbf24, #d97706)' }}>
                {america.icon}
              </div>
              <div>
                <div className="inline-block text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded"
                  style={{ background: 'rgba(245,158,11,.2)', color: '#fde68a' }}>
                  ✨ ГЛАВНАЯ МЕЧТА
                </div>
                <div className="font-serif text-lg mt-1">{america.name}</div>
              </div>
            </div>

            <div className="mt-4 flex justify-between items-baseline">
              <div className="font-serif" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>
                ${america.saved.toLocaleString()}
              </div>
              <div className="text-right">
                <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>ОСТАЛОСЬ</div>
                <div className="text-[15px] font-semibold" style={{ color: '#fde68a' }}>
                  ${(america.target - america.saved).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
              <div className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (america.saved / america.target) * 100)}%`,
                  background: 'linear-gradient(90deg, #fbbf24, #fde68a)',
                  boxShadow: '0 0 12px rgba(245,158,11,.5)'
                }} />
            </div>

            <div className="flex justify-between mt-2 text-[9px]" style={{ color: 'rgba(255,255,255,.4)' }}>
              <span style={{ color: '#fde68a', fontWeight: 600 }}>$0</span>
              <span>$25K</span><span>$50K</span><span>$75K</span>
              <span style={{ color: 'rgba(255,255,255,.6)' }}>${(america.target/1000)}K</span>
            </div>

            <div className="mt-4 flex justify-between items-center">
              <div>
                <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.5)' }}>ЕЖЕМЕСЯЧНО</div>
                <div className="text-sm font-semibold">${america.monthlyContrib.toLocaleString()} · {monthsToGoal(america)} мес</div>
              </div>
              <button onClick={() => setShowAdd(america.id)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1"
                style={{ background: '#fde68a', color: '#78350f' }}>
                Пополнить <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {sorted.slice(1).map(g => {
            const pct = (g.saved / g.target) * 100;
            const colors = ['#10b981', '#f59e0b', '#f43f5e'];
            const color = colors[(g.priority - 2) % colors.length];
            return (
              <div key={g.id} className="bg-white rounded-2xl p-3.5 border" style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
                <div className="flex gap-3 items-center">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: `${color}15` }}>
                    {g.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">{g.name}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>
                      ${g.monthlyContrib}/мес · ≈ {monthsToGoal(g)} мес
                    </div>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <div className="font-serif text-lg font-medium" style={{ letterSpacing: '-0.3px' }}>
                      ${Math.round(g.saved / 1000)}k
                    </div>
                    <button onClick={() => setShowAdd(g.id)} className="w-7 h-7 rounded-lg text-white flex items-center justify-center ml-1"
                      style={{ background: color }}>
                      <Plus size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div className="h-1 rounded-full mt-3 overflow-hidden" style={{ background: '#f4efe5' }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
                </div>
                <div className="flex justify-between mt-1.5 text-[10px]" style={{ color: '#9e9891' }}>
                  <span>{pct.toFixed(0)}% · ${g.saved.toLocaleString()} из ${g.target.toLocaleString()}</span>
                  <span style={{ color, fontWeight: 600 }}>
                    {pct < 10 ? 'начало пути' : pct < 40 ? 'на верном пути' : pct < 80 ? 'уже близко' : 'финиш рядом'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== MORE HUB ==================== */
function More({ setMoreSection, resetData }) {
  const items = [
    { key: 'analysis', icon: Brain, title: 'Анализ и советы', sub: 'Скор, сценарии, чек-листы', color: '#047857', bg: '#ecfdf5' },
    { key: 'charts', icon: BarChart3, title: 'Графики', sub: 'Визуализация всех данных', color: '#4f46e5', bg: '#eef2ff' },
    { key: 'budget', icon: PiggyBank, title: 'Бюджет', sub: 'Лимиты по категориям', color: '#d97706', bg: '#fef3c7' },
    { key: 'investments', icon: LineChart, title: 'Инвестиции', sub: 'Портфель акций и ETF', color: '#4f46e5', bg: '#eef2ff' },
    { key: 'capital', icon: Wallet, title: 'Капитал', sub: 'Активы и обязательства', color: '#1a1612', bg: '#f5f0e8' },
    { key: 'export', icon: Download, title: 'Экспорт / Импорт', sub: 'Резервная копия данных', color: '#8b5cf6', bg: '#f5f3ff' },
    { key: 'instructions', icon: BookOpen, title: 'Инструкция', sub: 'Как пользоваться', color: '#0891b2', bg: '#ecfeff' },
    { key: 'profile', icon: Briefcase, title: 'Профиль', sub: 'Имя, аватар', color: '#8b5cf6', bg: '#f5f3ff' },
    { key: 'settings', icon: Settings, title: 'Настройки', sub: 'Депозит, лимиты риска', color: '#f59e0b', bg: '#fffbeb' },
  ];

  return (
    <div>
      <Header title="Ещё" />
      <div className="px-4 space-y-2">
        {items.map(it => (
          <button key={it.key} onClick={() => setMoreSection(it.key)}
            className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left"
            style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: it.bg }}>
              <it.icon size={20} style={{ color: it.color }} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm">{it.title}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9e9891' }}>{it.sub}</div>
            </div>
            <ChevronRight size={18} style={{ color: '#9e9891' }} />
          </button>
        ))}

        <button onClick={resetData}
          className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left mt-4"
          style={{ borderColor: '#fecdd3' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#fef2f2' }}>
            <AlertTriangle size={20} style={{ color: '#b91c1c' }} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: '#b91c1c' }}>Сбросить данные</div>
            <div className="text-xs mt-0.5" style={{ color: '#9e9891' }}>Вернуть к демо</div>
          </div>
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif italic text-sm" style={{ color: '#5a5550' }}>
            «Лучший дизайн — тот, что становится невидимым, потому что он идеально служит задаче»
          </div>
          <div className="text-[11px] mt-2 font-semibold tracking-wider" style={{ color: '#9e9891' }}>— DIETER RAMS —</div>
        </div>
      </div>
    </div>
  );
}

/* ==================== ANALYSIS (NEW) ==================== */
function Analysis({ data, onBack }) {
  const health = useMemo(() => computeHealthScore(data), [data]);
  const scenarios = useMemo(() => computeScenarios(data), [data]);
  const setupStats = useMemo(() => groupTradeStats(data.trades, t => t.setup), [data.trades]);
  const sessionStats = useMemo(() => groupTradeStats(data.trades, t => t.session), [data.trades]);
  const mistakes = useMemo(() => computeMistakeAnalysis(data.trades), [data.trades]);

  return (
    <div>
      <SubHeader title="Анализ и советы" onBack={onBack} />

      <div className="px-4 pb-4">
        {/* Health score big */}
        <div className="rounded-3xl p-5 mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f5f0e8 100%)', border: '1px solid #ebe5da' }}>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90">
                <circle cx="48" cy="48" r="42" fill="none" stroke="#f4efe5" strokeWidth="8" />
                <circle cx="48" cy="48" r="42" fill="none" stroke={health.verdictColor} strokeWidth="8"
                  strokeDasharray={`${(health.total / 100) * 263.9} 263.9`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="font-serif text-3xl font-semibold leading-none" style={{ color: health.verdictColor }}>
                  {health.total}
                </div>
                <div className="text-[9px] font-semibold tracking-wider mt-0.5" style={{ color: '#9e9891' }}>
                  ИЗ 100
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ЗДОРОВЬЕ ФИНАНСОВ</div>
              <div className="font-serif text-2xl mt-0.5 font-medium" style={{ color: health.verdictColor, letterSpacing: '-0.8px' }}>
                {health.verdict}
              </div>
              <div className="text-[11px] mt-1" style={{ color: '#5a5550' }}>
                {health.total >= 80 ? 'Всё под контролем. Держи планку.' :
                 health.total >= 60 ? 'Хороший темп. Есть куда расти.' :
                 health.total >= 40 ? 'Средний результат. Есть что улучшить.' :
                 'Нужны изменения. Смотри разбор ниже.'}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 pt-4 border-t" style={{ borderColor: '#ebe5da' }}>
            {health.parts.map((p, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline text-[12px] mb-1">
                  <span>{p.label}</span>
                  <span style={{ color: '#9e9891' }} className="text-[10px]">
                    {p.hint} · <span style={{ color: '#1a1612', fontWeight: 600 }}>{p.value}/{p.max}</span>
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#f4efe5' }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${(p.value / p.max) * 100}%`, background: health.verdictColor }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scenarios to America */}
        {scenarios.length > 0 && (
          <>
            <SectionLabel>🇺🇸 Как дойти до США быстрее</SectionLabel>
            <div className="space-y-2 mb-4">
              {scenarios.map((sc, i) => (
                <div key={i} className="bg-white rounded-2xl p-3.5 border flex items-center gap-3"
                  style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: '#fef3c7' }}>
                    {sc.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-[13px]">{sc.title}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>
                      ${Math.round(sc.newContrib)}/мес · вместо {sc.currentMonths} мес
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif text-lg font-medium" style={{ color: '#047857' }}>
                      −{sc.saved}
                    </div>
                    <div className="text-[10px] font-semibold" style={{ color: '#047857' }}>МЕС</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Best setup */}
        {setupStats.length > 0 && (
          <>
            <SectionLabel>🎯 Трейдинг — твои сильные стороны</SectionLabel>
            <div className="bg-white rounded-2xl p-4 border mb-3"
              style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#047857' }}>
                <Award size={13} />
                <span>ЛУЧШИЙ СЕТАП</span>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="font-serif text-2xl font-medium" style={{ letterSpacing: '-0.8px' }}>{setupStats[0].name}</div>
                <div className="text-[12px]" style={{ color: '#047857' }}>
                  +${setupStats[0].total.toFixed(0)}
                </div>
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>
                {setupStats[0].count} сделок · Win {(setupStats[0].winRate * 100).toFixed(0)}% · Avg {setupStats[0].avgR.toFixed(2)}R
              </div>
              {setupStats.length > 1 && setupStats[setupStats.length - 1].total < 0 && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: '#ebe5da' }}>
                  <div className="text-[11px] font-semibold tracking-wider mb-1" style={{ color: '#b91c1c' }}>
                    ⚠️ ХУДШИЙ СЕТАП
                  </div>
                  <div className="text-[13px]">
                    <strong>{setupStats[setupStats.length - 1].name}</strong> —
                    <span style={{ color: '#b91c1c' }}> ${setupStats[setupStats.length - 1].total.toFixed(0)}</span>
                  </div>
                  <div className="text-[11px] mt-0.5" style={{ color: '#5a5550' }}>
                    Попробуй пока не торговать этот сетап
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Mistakes analysis */}
        {mistakes.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border mb-3"
            style={{ borderColor: '#fecdd3', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#b91c1c' }}>
              <AlertTriangle size={13} />
              <span>ОШИБКИ — СКОЛЬКО СТОЯТ</span>
            </div>
            <div className="space-y-2">
              {mistakes.slice(0, 3).map((m, i) => (
                <div key={i} className="flex justify-between items-center text-[13px]">
                  <span>{m.name} <span style={{ color: '#9e9891' }}>× {m.count}</span></span>
                  <span className="font-serif font-medium" style={{ color: '#b91c1c' }}>
                    {m.totalLoss < 0 ? '−' : ''}${Math.abs(m.totalLoss).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
            {mistakes.length > 0 && (
              <div className="text-[11px] mt-2 pt-2 border-t" style={{ color: '#5a5550', borderColor: '#fecdd3' }}>
                💡 Убрать эти ошибки = +{fmtShort(Math.abs(mistakes.reduce((s, m) => s + m.totalLoss, 0)))} к P&L
              </div>
            )}
          </div>
        )}

        {/* Checklists */}
        <SectionLabel>✅ Чек-листы</SectionLabel>
        <Checklist title="Утро" emoji="☀️" items={[
          'Выспался (≥7 часов)',
          'Проверил экономический календарь',
          'Просмотрел премаркет и открытые позиции',
          'Установил дневной лимит потерь',
          'Настроение — ровное (не FOMO, не мстить)'
        ]} />
        <Checklist title="Перед сделкой" emoji="🎯" items={[
          'Сетап подтверждён (не угадываю)',
          'Стоп установлен сразу',
          'Риск ≤ 1% депозита',
          'Reward/Risk ≥ 2:1',
          'Знаю, где выход по прибыли'
        ]} />
        <Checklist title="Вечер" emoji="🌙" items={[
          'Записал все сделки в журнал',
          'Отметил ошибки (если были)',
          'Поставил себе оценку дисциплины',
          'Наметил план на завтра',
          'Закрыл торговлю — отдыхаю'
        ]} />
      </div>
    </div>
  );
}

function Checklist({ title, emoji, items }) {
  const [checked, setChecked] = useState({});
  const toggle = (i) => setChecked({ ...checked, [i]: !checked[i] });

  return (
    <div className="bg-white rounded-2xl p-4 border mb-3" style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{emoji}</span>
        <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{title}</div>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <button key={i} onClick={() => toggle(i)} className="flex items-center gap-2.5 w-full text-left">
            {checked[i]
              ? <CheckCircle2 size={18} style={{ color: '#047857' }} strokeWidth={2} />
              : <Circle size={18} style={{ color: '#d1d5db' }} strokeWidth={2} />}
            <span className="text-[13px]" style={{
              color: checked[i] ? '#9e9891' : '#1a1612',
              textDecoration: checked[i] ? 'line-through' : 'none'
            }}>{it}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="text-[11px] font-semibold tracking-wider mb-2 mt-1" style={{ color: '#5a5550' }}>
      {children}
    </div>
  );
}

/* ==================== BUDGET (NEW) ==================== */
function Budget({ data, save, onBack }) {
  const usage = useMemo(() => computeBudgetUsage(data), [data]);
  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState('');

  const thisMonth = monthStr();
  const totalBudget = Object.values(data.budget || {}).reduce((s, v) => s + v, 0);
  const totalSpent = usage.reduce((s, u) => s + u.spent, 0);
  const overallPct = totalBudget > 0 ? totalSpent / totalBudget : 0;

  const del = async (cat) => {
    const newBudget = { ...data.budget };
    delete newBudget[cat];
    await save({ ...data, budget: newBudget });
  };

  const updateLimit = async (cat, val) => {
    const num = parseFloat(val) || 0;
    if (num <= 0) {
      await del(cat);
      return;
    }
    await save({ ...data, budget: { ...data.budget, [cat]: num } });
  };

  const addCategory = async () => {
    if (!newCat || data.budget?.[newCat]) return;
    await save({ ...data, budget: { ...data.budget, [newCat]: 100 } });
    setNewCat('');
    setShowAdd(false);
  };

  const availableCats = EXPENSE_CATS.filter(c => !data.budget?.[c]);

  return (
    <div>
      <SubHeader title="Бюджет" onBack={onBack} right={
        <button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl text-white flex items-center justify-center"
          style={{ background: '#1a1612' }}>
          <Plus size={18} strokeWidth={2.5} />
        </button>
      } />

      <div className="px-4">
        {/* Overall bar */}
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)' }}>
          <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>БЮДЖЕТ · МЕСЯЦ</div>
          <div className="font-serif mt-1" style={{ fontSize: '32px', letterSpacing: '-1.5px', lineHeight: 1 }}>
            ${totalSpent.toLocaleString()} <span style={{ color: 'rgba(255,255,255,.5)', fontSize: '20px' }}>/ ${totalBudget.toLocaleString()}</span>
          </div>
          <div className="mt-3 h-2 rounded-full" style={{ background: 'rgba(255,255,255,.15)' }}>
            <div className="h-full rounded-full"
              style={{
                width: `${Math.min(100, overallPct * 100)}%`,
                background: overallPct > 1 ? '#dc2626' : overallPct > 0.8 ? '#fbbf24' : '#ffffff'
              }} />
          </div>
          <div className="flex justify-between mt-2 text-[11px]" style={{ color: 'rgba(255,255,255,.7)' }}>
            <span>{(overallPct * 100).toFixed(0)}% потрачено</span>
            <span>${Math.max(0, totalBudget - totalSpent).toLocaleString()} осталось</span>
          </div>
        </div>

        <div className="text-[13px] font-semibold mb-2">По категориям</div>
        <div className="space-y-2 mb-4">
          {usage.map(u => {
            const color = u.status === 'over' ? '#b91c1c' : u.status === 'warning' ? '#d97706' : '#047857';
            const bgColor = u.status === 'over' ? '#fef2f2' : u.status === 'warning' ? '#fef3c7' : '#ecfdf5';
            return (
              <div key={u.category} className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#ebe5da' }}>
                <div className="flex justify-between items-center">
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="text-[13px] font-medium truncate">{u.category}</div>
                    <div className="text-[11px]" style={{ color: '#9e9891' }}>
                      ${u.spent.toFixed(0)} из ${u.limit}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="font-serif text-lg font-medium" style={{ color }}>
                      {(u.pct * 100).toFixed(0)}%
                    </div>
                    <input
                      type="number"
                      value={u.limit}
                      onChange={(e) => updateLimit(u.category, e.target.value)}
                      className="w-14 text-right font-serif text-sm rounded px-1 py-0.5 border"
                      style={{ borderColor: '#ebe5da', background: '#faf8f3' }}
                    />
                    <button onClick={() => del(u.category)} style={{ color: '#9e9891' }} className="p-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="h-1 rounded-full mt-2 overflow-hidden" style={{ background: bgColor }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${Math.min(100, u.pct * 100)}%`, background: color }} />
                </div>
              </div>
            );
          })}
          {usage.length === 0 && (
            <div className="bg-white rounded-2xl p-8 text-center border text-sm"
              style={{ borderColor: '#ebe5da', color: '#9e9891' }}>
              Ещё нет лимитов. Нажми «+» чтобы добавить.
            </div>
          )}
        </div>

        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(26,22,18,.5)' }} onClick={() => setShowAdd(false)}>
            <div className="w-full max-w-md rounded-t-3xl p-5" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-3">
                <div className="font-serif text-lg">Новая категория в бюджете</div>
                <button onClick={() => setShowAdd(false)} className="p-2"><X size={22} /></button>
              </div>
              <select value={newCat} onChange={e => setNewCat(e.target.value)}
                className="w-full bg-white rounded-2xl px-4 py-3 border focus:outline-none"
                style={{ borderColor: '#ebe5da' }}>
                <option value="">Выберите категорию</option>
                {availableCats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={addCategory}
                className="w-full mt-4 text-white font-semibold py-3.5 rounded-2xl"
                style={{ background: '#1a1612' }}>
                Добавить с лимитом $100
              </button>
              <div className="h-8" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== INVESTMENTS (NEW) ==================== */
function Investments({ data, save, onBack, onAdd, setEditing }) {
  const portfolio = useMemo(() => computePortfolio(data), [data]);
  const totalValue = portfolio.reduce((s, p) => s + p.value, 0);
  const totalCost = portfolio.reduce((s, p) => s + p.cost, 0);
  const totalPnl = totalValue - totalCost;
  const totalPnlPct = totalCost > 0 ? totalPnl / totalCost : 0;

  const del = async (id) => {
    await save({ ...data, investments: data.investments.filter(i => i.id !== id) });
  };

  return (
    <div>
      <SubHeader title="Инвестиции" onBack={onBack} right={
        <button onClick={onAdd} className="w-9 h-9 rounded-xl text-white flex items-center justify-center"
          style={{ background: '#1a1612' }}>
          <Plus size={18} strokeWidth={2.5} />
        </button>
      } />

      <div className="px-4">
        {/* Portfolio summary */}
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)' }}>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(167,139,250,.3), transparent 70%)' }} />
          <div className="relative">
            <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>ПОРТФЕЛЬ · ОБЩАЯ СТОИМОСТЬ</div>
            <div className="font-serif mt-1" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>
              ${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <div className="backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-semibold"
                style={{ background: totalPnl >= 0 ? 'rgba(16,185,129,.25)' : 'rgba(239,68,68,.25)', color: totalPnl >= 0 ? '#6ee7b7' : '#fca5a5' }}>
                {totalPnl >= 0 ? '+' : ''}${Math.abs(totalPnl).toFixed(0)} ({(totalPnlPct * 100).toFixed(1)}%)
              </div>
              <span className="text-[11px]" style={{ color: 'rgba(255,255,255,.6)' }}>вложено ${totalCost.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <div className="text-[13px] font-semibold mb-2">Позиции</div>
        <div className="space-y-2">
          {portfolio.map(p => {
            const isUp = p.pnl >= 0;
            return (
              <div key={p.id} className="bg-white rounded-2xl p-3.5 border relative"
                style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
                <button onClick={() => setEditing({ ...p, _kind: 'investment' })} className="w-full text-left">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{p.ticker}</div>
                        <div className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{ background: '#eef2ff', color: '#4f46e5' }}>{p.type.toUpperCase()}</div>
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>
                        {p.shares} шт × ${p.currentPrice.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>
                        ${p.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </div>
                      <div className="text-[11px] font-semibold" style={{ color: isUp ? '#047857' : '#b91c1c' }}>
                        {isUp ? '+' : '−'}${Math.abs(p.pnl).toFixed(0)} · {(p.pnlPct * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </button>
                <button onClick={() => del(p.id)} className="absolute top-2 right-2 opacity-30 p-1" style={{ color: '#9e9891' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
          {portfolio.length === 0 && (
            <div className="bg-white rounded-2xl p-8 text-center border text-sm"
              style={{ borderColor: '#ebe5da', color: '#9e9891' }}>
              Нет инвестиций. Нажми «+» чтобы добавить.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== TRADE STATS (NEW DETAILED) ==================== */
function TradeStats({ data, onBack }) {
  const s = useMemo(() => computeTradeStats(data.trades), [data.trades]);
  const bySetup = useMemo(() => groupTradeStats(data.trades, t => t.setup), [data.trades]);
  const bySession = useMemo(() => groupTradeStats(data.trades, t => t.session), [data.trades]);
  const mistakes = useMemo(() => computeMistakeAnalysis(data.trades), [data.trades]);

  // best/worst day
  const byDay = useMemo(() => groupTradeStats(data.trades, t => t.date), [data.trades]);
  const bestDay = byDay[0];
  const worstDay = byDay.length > 1 ? byDay[byDay.length - 1] : null;

  // longest streaks
  const streaks = useMemo(() => {
    const sorted = [...data.trades].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    let winStreak = 0, lossStreak = 0, maxWin = 0, maxLoss = 0;
    sorted.forEach(t => {
      const pnl = computeTradePnl(t);
      if (pnl > 0) { winStreak++; lossStreak = 0; maxWin = Math.max(maxWin, winStreak); }
      else if (pnl < 0) { lossStreak++; winStreak = 0; maxLoss = Math.max(maxLoss, lossStreak); }
    });
    return { maxWin, maxLoss };
  }, [data.trades]);

  return (
    <div>
      <SubHeader title="Полная статистика" onBack={onBack} />

      <div className="px-4 pb-4">
        {/* Main KPIs */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>WIN RATE</div>
            <div className="font-serif text-3xl font-medium mt-1" style={{ color: '#047857', letterSpacing: '-1px' }}>
              {(s.winRate * 100).toFixed(0)}%
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>{data.trades.length} сделок</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>PROFIT FACTOR</div>
            <div className="font-serif text-3xl font-medium mt-1" style={{ color: s.pf >= 1.5 ? '#047857' : '#d97706', letterSpacing: '-1px' }}>
              {s.pf.toFixed(2)}
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>цель ≥ 1.5</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>AVG R</div>
            <div className="font-serif text-3xl font-medium mt-1" style={{ color: s.avgR >= 1 ? '#047857' : '#d97706', letterSpacing: '-1px' }}>
              {s.avgR.toFixed(2)}
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>цель ≥ 1R</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>P&L ВСЕГО</div>
            <div className="font-serif text-3xl font-medium mt-1" style={{ color: s.totalPnl >= 0 ? '#047857' : '#b91c1c', letterSpacing: '-1px' }}>
              {s.totalPnl >= 0 ? '+' : '−'}${Math.abs(s.totalPnl).toFixed(0)}
            </div>
            <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>дисц {s.avgDiscipline.toFixed(1)}/5</div>
          </div>
        </div>

        {/* By setup */}
        <SectionLabel>По сетапам</SectionLabel>
        <div className="bg-white rounded-2xl border overflow-hidden mb-3" style={{ borderColor: '#ebe5da' }}>
          {bySetup.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2 px-3 py-2.5 border-b last:border-0"
              style={{ borderColor: '#f4efe5' }}>
              <div className="flex-1">
                <div className="text-[13px] font-medium">{s.name}</div>
                <div className="text-[10px]" style={{ color: '#9e9891' }}>
                  {s.count} сд · win {(s.winRate * 100).toFixed(0)}% · {s.avgR.toFixed(2)}R
                </div>
              </div>
              <div className="font-serif text-base font-medium" style={{ color: s.total >= 0 ? '#047857' : '#b91c1c' }}>
                {s.total >= 0 ? '+' : '−'}${Math.abs(s.total).toFixed(0)}
              </div>
            </div>
          ))}
        </div>

        {/* By session */}
        <SectionLabel>По сессиям</SectionLabel>
        <div className="bg-white rounded-2xl border overflow-hidden mb-3" style={{ borderColor: '#ebe5da' }}>
          {bySession.map(s => (
            <div key={s.name} className="flex items-center gap-2 px-3 py-2.5 border-b last:border-0"
              style={{ borderColor: '#f4efe5' }}>
              <div className="flex-1">
                <div className="text-[13px] font-medium">{s.name}</div>
                <div className="text-[10px]" style={{ color: '#9e9891' }}>
                  {s.count} сд · win {(s.winRate * 100).toFixed(0)}% · {s.avgR.toFixed(2)}R
                </div>
              </div>
              <div className="font-serif text-base font-medium" style={{ color: s.total >= 0 ? '#047857' : '#b91c1c' }}>
                {s.total >= 0 ? '+' : '−'}${Math.abs(s.total).toFixed(0)}
              </div>
            </div>
          ))}
        </div>

        {/* Days */}
        {bestDay && (
          <>
            <SectionLabel>Лучший и худший день</SectionLabel>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#d1fae5' }}>
                <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#047857' }}>ЛУЧШИЙ</div>
                <div className="text-[12px] mt-1">{bestDay.name}</div>
                <div className="font-serif text-lg mt-1 font-medium" style={{ color: '#047857' }}>+${bestDay.total.toFixed(0)}</div>
              </div>
              {worstDay && (
                <div className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#fecdd3' }}>
                  <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#b91c1c' }}>ХУДШИЙ</div>
                  <div className="text-[12px] mt-1">{worstDay.name}</div>
                  <div className="font-serif text-lg mt-1 font-medium" style={{ color: '#b91c1c' }}>
                    {worstDay.total >= 0 ? '+' : '−'}${Math.abs(worstDay.total).toFixed(0)}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Streaks */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>MAX ПОБЕД ПОДРЯД</div>
            <div className="font-serif text-2xl mt-1 font-medium" style={{ color: '#047857' }}>{streaks.maxWin}</div>
          </div>
          <div className="bg-white rounded-2xl p-3 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>MAX ПОТЕРЬ ПОДРЯД</div>
            <div className="font-serif text-2xl mt-1 font-medium" style={{ color: '#b91c1c' }}>{streaks.maxLoss}</div>
          </div>
        </div>

        {/* Mistakes */}
        {mistakes.length > 0 && (
          <>
            <SectionLabel>Ошибки — сколько стоят</SectionLabel>
            <div className="bg-white rounded-2xl border overflow-hidden mb-3" style={{ borderColor: '#ebe5da' }}>
              {mistakes.map(m => (
                <div key={m.name} className="flex justify-between items-center px-3 py-2.5 border-b last:border-0"
                  style={{ borderColor: '#f4efe5' }}>
                  <div>
                    <div className="text-[13px] font-medium">{m.name}</div>
                    <div className="text-[10px]" style={{ color: '#9e9891' }}>{m.count} раз</div>
                  </div>
                  <div className="font-serif text-base font-medium" style={{ color: m.totalLoss >= 0 ? '#047857' : '#b91c1c' }}>
                    {m.totalLoss >= 0 ? '+' : '−'}${Math.abs(m.totalLoss).toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ==================== CAPITAL ==================== */
function Capital({ data, save, onBack }) {
  const nw = data.netWorth;
  const totalAssets = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const totalLiab = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const net = totalAssets - totalLiab;

  const update = async (key, val) => {
    const num = parseFloat(val) || 0;
    await save({ ...data, netWorth: { ...nw, [key]: num } });
  };

  const assetItems = [
    ['cash', 'Наличные', '💵', '#ecfdf5', 'доступно мгновенно'],
    ['bank', 'Банковский счёт', '🏦', '#e0f2fe', ''],
    ['deposits', 'Депозиты', '💰', '#fef3c7', '+ 5% годовых'],
    ['brokerage', 'Брокерский счёт', '📈', '#e0f2fe', ''],
    ['crypto', 'Криптовалюта', '⚡', '#fef3c7', ''],
    ['realEstate', 'Недвижимость', '🏠', '#f5f0e8', ''],
    ['car', 'Автомобиль', '🚗', '#fdf2f8', ''],
    ['other', 'Прочее', '💎', '#f5f0e8', '']
  ];
  const liabItems = [
    ['mortgage', 'Ипотека', '🏠'],
    ['carLoan', 'Автокредит', '🚗'],
    ['creditCards', 'Кредитные карты', '💳'],
    ['otherDebt', 'Прочие долги', '📋']
  ];

  return (
    <div>
      <SubHeader title="Капитал" subtitle="Апрель 2026" onBack={onBack} />

      <div className="px-4">
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1a1612 0%, #2d251d 100%)' }}>
          <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(217,119,6,.2), transparent 70%)' }} />
          <div className="relative">
            <div className="text-xs" style={{ color: 'rgba(255,255,255,.6)' }}>Общий капитал</div>
            <div className="font-serif mt-1" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>
              ${net.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="rounded-2xl p-3.5 border" style={{ background: '#ecfdf5', borderColor: '#d1fae5' }}>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#047857' }} />
              <span className="text-[11px] font-semibold" style={{ color: '#047857' }}>Активы</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ color: '#064e3b', letterSpacing: '-0.8px' }}>
              ${totalAssets.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl p-3.5 border" style={{ background: '#fff7ed', borderColor: '#fed7aa' }}>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#ea580c' }} />
              <span className="text-[11px] font-semibold" style={{ color: '#ea580c' }}>Долги</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ color: '#7c2d12', letterSpacing: '-0.8px' }}>
              ${totalLiab.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="text-[13px] font-semibold mb-2">Твои активы</div>
        <div className="bg-white rounded-2xl border divide-y mb-4 overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {assetItems.map(([key, label, emoji, bg, sub]) => (
            <div key={key} className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: bg }}>
                {emoji}
              </div>
              <div className="flex-1">
                <div className="text-[13px] font-medium">{label}</div>
                {sub && <div className="text-[10px]" style={{ color: '#9e9891' }}>{sub}</div>}
              </div>
              <input
                type="number" value={nw[key] || ''}
                onChange={(e) => update(key, e.target.value)}
                placeholder="0"
                className="w-24 font-serif text-right text-sm font-medium bg-transparent rounded-lg px-2 py-1 focus:outline-none"
                style={{ color: '#1a1612' }}
              />
            </div>
          ))}
        </div>

        <div className="text-[13px] font-semibold mb-2">Обязательства</div>
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {liabItems.map(([key, label, emoji]) => (
            <div key={key} className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: '#fef2f2' }}>
                {emoji}
              </div>
              <div className="flex-1 text-[13px] font-medium">{label}</div>
              <input
                type="number" value={nw[key] || ''}
                onChange={(e) => update(key, e.target.value)}
                placeholder="0"
                className="w-24 font-serif text-right text-sm font-medium bg-transparent rounded-lg px-2 py-1 focus:outline-none"
                style={{ color: '#b91c1c' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== INSTRUCTIONS (NEW) ==================== */
function Instructions({ onBack }) {
  const sections = [
    {
      icon: '🏠', title: 'Главная',
      text: 'Быстрый обзор финансов: цель США, твой скор здоровья, доходы/расходы месяца и умный совет дня.',
      tips: ['Каждый день смотри первым делом — настраивает на фокус', 'Тапни на скор — откроется полный анализ']
    },
    {
      icon: '💳', title: 'Операции',
      text: '16 категорий доходов и 58 категорий расходов. Записывай каждую трату — это основа всей аналитики.',
      tips: ['Записывай сразу после покупки — пока не забыл', 'Свайп + тап для редактирования', 'Чем детальнее — тем точнее бюджет и анализ']
    },
    {
      icon: '📈', title: 'Трейдинг',
      text: 'Журнал дей-трейдера. Сетап, сессия, R-мультипл, дисциплина. P&L считается автоматически.',
      tips: ['Не пропускай ни одной сделки — данных должно быть много', 'Отмечай ошибки честно — именно они стоят денег', 'Посмотри «Полную статистику» чтобы найти свои сильные сетапы']
    },
    {
      icon: '🎯', title: 'Цели',
      text: 'Главная цель — переезд в США ($100,000). Плюс подушка, образование ребёнка, отпуск.',
      tips: ['Пополняй цели каждый месяц вручную', 'Большая золотая карточка — твоя главная мечта', 'В анализе увидишь сценарии ускорения']
    },
    {
      icon: '🧠', title: 'Анализ и советы',
      text: 'Скор 0-100 по 4 факторам: сбережения, рост капитала, дисциплина трейдинга, прогресс по цели.',
      tips: ['Цель — держать скор ≥ 70', 'Сценарии покажут, как дойти до США быстрее', 'Чек-листы — утро, перед сделкой, вечер']
    },
    {
      icon: '💰', title: 'Бюджет',
      text: 'Устанавливай лимиты по категориям расходов. Цвет покажет: зелёный = в норме, жёлтый ≥80%, красный = превышение.',
      tips: ['Начни с 5-7 самых крупных категорий', 'Смотри в конце месяца — корректируй лимиты']
    },
    {
      icon: '📊', title: 'Инвестиции',
      text: 'Трекинг портфеля: акции, ETF, крипта. Показывает текущую стоимость, P&L, процент.',
      tips: ['Обновляй цены раз в неделю', 'Всё заносится вручную — это не брокер']
    },
    {
      icon: '💎', title: 'Капитал',
      text: 'Net Worth = активы − долги. Редактируется вручную. Обновляй раз в месяц.',
      tips: ['Это самый важный показатель в долгосроке', 'Должен расти каждый месяц — это значит ты становишься богаче']
    },
  ];

  return (
    <div>
      <SubHeader title="Как пользоваться" onBack={onBack} />
      <div className="px-4 pb-4 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif text-lg font-medium mb-2" style={{ letterSpacing: '-0.3px' }}>Добро пожаловать</div>
          <div className="text-[13px] leading-relaxed" style={{ color: '#5a5550' }}>
            Это твой личный финансовый центр. Записывай операции каждый день, раз в месяц обновляй капитал и инвестиции — и приложение само построит всю аналитику.
          </div>
          <div className="text-[13px] leading-relaxed mt-2" style={{ color: '#5a5550' }}>
            Главная цель — <strong style={{ color: '#047857' }}>$100,000 и переезд в США</strong>. Всё остальное работает на эту задачу.
          </div>
        </div>

        {sections.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{s.icon}</span>
              <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{s.title}</div>
            </div>
            <div className="text-[13px] leading-relaxed mb-2" style={{ color: '#5a5550' }}>
              {s.text}
            </div>
            {s.tips.length > 0 && (
              <div className="space-y-1 pt-2 border-t" style={{ borderColor: '#f4efe5' }}>
                {s.tips.map((tip, j) => (
                  <div key={j} className="flex gap-2 text-[12px]" style={{ color: '#1a1612' }}>
                    <span style={{ color: '#d97706' }}>→</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif italic text-sm" style={{ color: '#5a5550' }}>
            «Что не измеряется, тем нельзя управлять»
          </div>
          <div className="text-[11px] mt-2 font-semibold tracking-wider" style={{ color: '#9e9891' }}>— ПИТЕР ДРУКЕР —</div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SETTINGS / PROFILE ==================== */
function SettingsView({ data, save, onBack }) {
  const s = data.settings;
  const update = async (key, val) => {
    const num = parseFloat(val) || 0;
    await save({ ...data, settings: { ...s, [key]: num } });
  };

  return (
    <div>
      <SubHeader title="Настройки" onBack={onBack} />
      <div className="px-4">
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {[
            ['deposit', 'Депозит трейдинга', '$'],
            ['riskPerTrade', 'Риск на сделку (0.01 = 1%)', ''],
            ['dailyLossLimit', 'Дневн. лимит потери (0.03 = 3%)', ''],
            ['emergencyMonths', 'Подушка в мес. расходов', 'мес']
          ].map(([k, l, u]) => (
            <div key={k} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 text-sm">{l}</div>
              <input type="number" step="0.01" value={s[k] ?? ''}
                onChange={(e) => update(k, e.target.value)}
                className="w-28 font-serif text-right text-sm font-medium bg-transparent focus:outline-none" />
              {u && <span className="text-xs" style={{ color: '#9e9891' }}>{u}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileView({ data, save, onBack }) {
  const [name, setName] = useState(data.user.name);
  const [initial, setInitial] = useState(data.user.initial);

  const saveProfile = async () => {
    await save({ ...data, user: { name: name || 'Алексей', initial: (initial || name[0] || 'А').toUpperCase() } });
    onBack();
  };

  return (
    <div>
      <SubHeader title="Профиль" onBack={onBack} />
      <div className="px-4">
        <div className="bg-white rounded-2xl p-6 border text-center" style={{ borderColor: '#ebe5da' }}>
          <div className="w-20 h-20 mx-auto rounded-full text-white font-serif text-3xl font-bold flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>
            {initial || 'А'}
          </div>
          <div className="mt-4 text-left">
            <label className="text-xs font-medium" style={{ color: '#5a5550' }}>Имя</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm focus:outline-none"
              style={{ borderColor: '#ebe5da', background: '#faf8f3' }} />
          </div>
          <div className="mt-3 text-left">
            <label className="text-xs font-medium" style={{ color: '#5a5550' }}>Инициал (для аватара)</label>
            <input type="text" maxLength={1} value={initial} onChange={(e) => setInitial(e.target.value.toUpperCase())}
              className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm focus:outline-none font-serif"
              style={{ borderColor: '#ebe5da', background: '#faf8f3' }} />
          </div>
          <button onClick={saveProfile}
            className="w-full mt-5 text-white font-semibold py-3 rounded-xl"
            style={{ background: '#1a1612' }}>
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODALS ==================== */
function ModalShell({ title, onClose, onSubmit, submitText = 'Добавить', children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(26,22,18,.5)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl max-h-[90vh] overflow-y-auto" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 border-b" style={{ background: '#faf8f3', borderColor: '#ebe5da' }}>
          <button onClick={onClose} style={{ color: '#5a5550' }} className="p-2 -ml-2"><X size={22} /></button>
          <div className="font-serif text-base font-medium">{title}</div>
          <button onClick={onSubmit} className="p-2 -mr-2" style={{ color: '#047857' }}><Check size={22} strokeWidth={2.5} /></button>
        </div>
        <div className="px-5 py-4">
          {children}
          <button onClick={onSubmit} className="w-full mt-4 text-white font-semibold py-3.5 rounded-2xl"
            style={{ background: '#1a1612' }}>
            {submitText}
          </button>
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-3">
      <div className="text-[11px] font-semibold mb-1.5 ml-1 tracking-wider" style={{ color: '#5a5550' }}>{label.toUpperCase()}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', background: 'white', border: '1px solid #ebe5da',
  borderRadius: '14px', padding: '14px 16px', fontSize: '14px', outline: 'none',
  fontFamily: 'Inter, sans-serif', color: '#1a1612'
};

function AddTxModal({ data, save, onClose, editing }) {
  const ed = editing;
  const [type, setType] = useState(ed?.type || 'expense');
  const [date, setDate] = useState(ed?.date || todayStr());
  const [category, setCategory] = useState(ed?.category || '');
  const [amount, setAmount] = useState(ed?.amount?.toString() || '');
  const [description, setDescription] = useState(ed?.description || '');

  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  const submit = async () => {
    if (!amount || !category) return;
    const tx = {
      id: ed?.id || Date.now(), type, date, category,
      amount: parseFloat(amount), description
    };
    let transactions;
    if (ed) transactions = data.transactions.map(t => t.id === ed.id ? tx : t);
    else transactions = [...data.transactions, tx];
    await save({ ...data, transactions });
    onClose();
  };

  return (
    <ModalShell title={ed ? 'Редактировать' : 'Новая операция'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => setType('income')} className="py-2.5 rounded-xl font-medium text-sm transition"
          style={{ background: type === 'income' ? '#047857' : 'transparent', color: type === 'income' ? 'white' : '#5a5550' }}>
          Доход
        </button>
        <button onClick={() => setType('expense')} className="py-2.5 rounded-xl font-medium text-sm transition"
          style={{ background: type === 'expense' ? '#1a1612' : 'transparent', color: type === 'expense' ? 'white' : '#5a5550' }}>
          Расход
        </button>
      </div>

      <Field label="Сумма">
        <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
          placeholder="0" autoFocus
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '28px', letterSpacing: '-1px', color: '#1a1612' }} />
      </Field>

      <Field label="Категория">
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">Выберите...</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>

      <Field label="Описание (необязательно)">
        <input type="text" value={description} onChange={e => setDescription(e.target.value)} style={inputStyle} />
      </Field>

      <Field label="Дата">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} />
      </Field>
    </ModalShell>
  );
}

function AddTradeModal({ data, save, onClose }) {
  const [t, setT] = useState({
    date: todayStr(), entryTime: '', exitTime: '', ticker: '', setup: SETUPS[0],
    session: SESSIONS[1], side: 'Long', entry: '', stop: '', tp: '', exit: '', qty: '', commission: '', discipline: 4, mistake: '—', notes: ''
  });

  const upd = (k, v) => setT({ ...t, [k]: v });

  const submit = async () => {
    if (!t.ticker || !t.entry || !t.exit || !t.qty) return;
    const trade = {
      id: Date.now(), ...t,
      entry: parseFloat(t.entry), stop: parseFloat(t.stop) || 0,
      tp: parseFloat(t.tp) || 0, exit: parseFloat(t.exit),
      qty: parseFloat(t.qty), commission: parseFloat(t.commission) || 0,
      discipline: parseInt(t.discipline) || 3
    };
    await save({ ...data, trades: [...data.trades, trade] });
    onClose();
  };

  return (
    <ModalShell title="Новая сделка" onClose={onClose} onSubmit={submit}>
      <div className="grid grid-cols-2 gap-2 mb-3 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => upd('side', 'Long')} className="py-2.5 rounded-xl font-medium text-sm"
          style={{ background: t.side === 'Long' ? '#047857' : 'transparent', color: t.side === 'Long' ? 'white' : '#5a5550' }}>Long</button>
        <button onClick={() => upd('side', 'Short')} className="py-2.5 rounded-xl font-medium text-sm"
          style={{ background: t.side === 'Short' ? '#f43f5e' : 'transparent', color: t.side === 'Short' ? 'white' : '#5a5550' }}>Short</button>
      </div>

      <Field label="Тикер">
        <input type="text" value={t.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())}
          autoFocus placeholder="AAPL"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500, letterSpacing: '-0.3px' }} />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Сетап"><select value={t.setup} onChange={e => upd('setup', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
          {SETUPS.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
        <Field label="Сессия"><select value={t.session} onChange={e => upd('session', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
          {SESSIONS.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Вход"><input type="number" inputMode="decimal" value={t.entry} onChange={e => upd('entry', e.target.value)} style={inputStyle} /></Field>
        <Field label="Выход"><input type="number" inputMode="decimal" value={t.exit} onChange={e => upd('exit', e.target.value)} style={inputStyle} /></Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Стоп"><input type="number" inputMode="decimal" value={t.stop} onChange={e => upd('stop', e.target.value)} style={inputStyle} /></Field>
        <Field label="TP"><input type="number" inputMode="decimal" value={t.tp} onChange={e => upd('tp', e.target.value)} style={inputStyle} /></Field>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Field label="Кол-во"><input type="number" inputMode="decimal" value={t.qty} onChange={e => upd('qty', e.target.value)} style={inputStyle} /></Field>
        <Field label="Комисс."><input type="number" inputMode="decimal" value={t.commission} onChange={e => upd('commission', e.target.value)} style={inputStyle} /></Field>
        <Field label="Дисц."><select value={t.discipline} onChange={e => upd('discipline', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
          {[1, 2, 3, 4, 5].map(x => <option key={x} value={x}>{x}/5</option>)}</select></Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Вход (время)"><input type="time" value={t.entryTime} onChange={e => upd('entryTime', e.target.value)} style={inputStyle} /></Field>
        <Field label="Выход (время)"><input type="time" value={t.exitTime} onChange={e => upd('exitTime', e.target.value)} style={inputStyle} /></Field>
      </div>

      <Field label="Ошибка"><select value={t.mistake} onChange={e => upd('mistake', e.target.value)} style={inputStyle}>
        {MISTAKES.map(x => <option key={x} value={x}>{x}</option>)}</select></Field>

      <Field label="Заметки"><input type="text" value={t.notes} onChange={e => upd('notes', e.target.value)} style={inputStyle} /></Field>
    </ModalShell>
  );
}

function AddToGoalModal({ data, save, onClose, goalId }) {
  const goal = data.goals.find(g => g.id === goalId);
  const [amount, setAmount] = useState('');

  const submit = async () => {
    const n = parseFloat(amount);
    if (!n) return;
    const goals = data.goals.map(g => g.id === goalId ? { ...g, saved: g.saved + n } : g);
    await save({ ...data, goals });
    onClose();
  };

  if (!goal) return null;

  return (
    <ModalShell title={`${goal.icon} ${goal.name}`} onClose={onClose} onSubmit={submit}>
      <Field label="Сколько добавить">
        <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
          autoFocus placeholder="0"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '32px', letterSpacing: '-1.5px', fontWeight: 500 }} />
      </Field>
      <div className="bg-white rounded-xl p-3 border mt-1" style={{ borderColor: '#ebe5da' }}>
        <div className="flex justify-between text-xs" style={{ color: '#5a5550' }}>
          <span>Сейчас отложено</span>
          <span className="font-serif font-medium">${goal.saved.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-xs mt-1" style={{ color: '#5a5550' }}>
          <span>Цель</span>
          <span className="font-serif font-medium">${goal.target.toLocaleString()}</span>
        </div>
      </div>
    </ModalShell>
  );
}

function AddInvestmentModal({ data, save, onClose, editing }) {
  const ed = editing;
  const [form, setForm] = useState({
    ticker: ed?.ticker || '',
    type: ed?.type || 'Акции',
    shares: ed?.shares?.toString() || '',
    avgPrice: ed?.avgPrice?.toString() || '',
    currentPrice: ed?.currentPrice?.toString() || '',
    notes: ed?.notes || ''
  });

  const upd = (k, v) => setForm({ ...form, [k]: v });

  const submit = async () => {
    if (!form.ticker || !form.shares || !form.avgPrice || !form.currentPrice) return;
    const inv = {
      id: ed?.id || Date.now(),
      ticker: form.ticker.toUpperCase(),
      type: form.type,
      shares: parseFloat(form.shares),
      avgPrice: parseFloat(form.avgPrice),
      currentPrice: parseFloat(form.currentPrice),
      notes: form.notes
    };
    let investments;
    if (ed) investments = data.investments.map(i => i.id === ed.id ? inv : i);
    else investments = [...(data.investments || []), inv];
    await save({ ...data, investments });
    onClose();
  };

  return (
    <ModalShell title={ed ? 'Редактировать позицию' : 'Новая инвестиция'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <Field label="Тикер">
        <input type="text" value={form.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())}
          autoFocus placeholder="AAPL"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500, letterSpacing: '-0.3px' }} />
      </Field>

      <Field label="Тип">
        <select value={form.type} onChange={e => upd('type', e.target.value)} style={inputStyle}>
          {INVESTMENT_TYPES.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      </Field>

      <Field label="Количество">
        <input type="number" step="0.0001" inputMode="decimal" value={form.shares} onChange={e => upd('shares', e.target.value)} style={inputStyle} />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Средняя цена покупки">
          <input type="number" step="0.01" inputMode="decimal" value={form.avgPrice} onChange={e => upd('avgPrice', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Текущая цена">
          <input type="number" step="0.01" inputMode="decimal" value={form.currentPrice} onChange={e => upd('currentPrice', e.target.value)} style={inputStyle} />
        </Field>
      </div>

      <Field label="Заметки">
        <input type="text" value={form.notes} onChange={e => upd('notes', e.target.value)} style={inputStyle} />
      </Field>
    </ModalShell>
  );
}

function SetBudgetModal({ data, save, onClose, category }) {
  const [limit, setLimit] = useState(data.budget?.[category]?.toString() || '');

  const submit = async () => {
    const num = parseFloat(limit) || 0;
    if (num <= 0) return;
    await save({ ...data, budget: { ...data.budget, [category]: num } });
    onClose();
  };

  return (
    <ModalShell title={`Лимит: ${category}`} onClose={onClose} onSubmit={submit} submitText="Сохранить">
      <Field label="Месячный лимит">
        <input type="number" inputMode="decimal" value={limit} onChange={e => setLimit(e.target.value)}
          autoFocus placeholder="0"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '32px', letterSpacing: '-1.5px', fontWeight: 500 }} />
      </Field>
    </ModalShell>
  );
}

/* ==================== SHARED UI ==================== */
function Header({ title, subtitle, right, serif }) {
  return (
    <div className="px-5 pt-5 pb-3 flex justify-between items-start">
      <div>
        {subtitle && <div className="text-xs" style={{ color: '#5a5550' }}>{subtitle}</div>}
        <div className={`${serif ? 'font-serif' : ''} text-2xl`} style={{ letterSpacing: serif ? '-1.5px' : '-0.5px', fontWeight: serif ? 400 : 700 }}>
          {title}
        </div>
      </div>
      {right}
    </div>
  );
}

function SubHeader({ title, subtitle, onBack, right }) {
  return (
    <div className="px-4 pt-5 pb-3 flex items-center gap-3">
      <button onClick={onBack} className="w-9 h-9 rounded-xl bg-white border flex items-center justify-center flex-shrink-0"
        style={{ borderColor: '#ebe5da' }}>
        <ChevronLeft size={18} />
      </button>
      <div className="flex-1">
        {subtitle && <div className="text-xs" style={{ color: '#5a5550' }}>{subtitle}</div>}
        <div className="font-serif text-2xl" style={{ letterSpacing: '-1.2px', lineHeight: 1 }}>{title}</div>
      </div>
      {right}
    </div>
  );
}

function BottomNav({ tab, setTab }) {
  const items = [
    { k: 'home', icon: Home, label: 'Главная' },
    { k: 'tx', icon: Wallet, label: 'Операции' },
    { k: 'trades', icon: TrendingUp, label: 'Трейдинг' },
    { k: 'goals', icon: Target, label: 'Цели' },
    { k: 'more', icon: MoreHorizontal, label: 'Ещё' }
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 flex justify-around py-2 backdrop-blur border-t"
      style={{ background: 'rgba(255,255,255,.92)', borderColor: '#ebe5da', paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
      <div className="w-full max-w-md mx-auto flex justify-around">
        {items.map(it => {
          const Ic = it.icon;
          const active = tab === it.k;
          return (
            <button key={it.k} onClick={() => setTab(it.k)} className="flex flex-col items-center gap-0.5 px-3 py-1.5">
              <Ic size={22} strokeWidth={active ? 2.5 : 1.8} style={{ color: active ? '#1a1612' : '#9e9891' }} />
              <span className="text-[10px] font-medium" style={{ color: active ? '#1a1612' : '#9e9891' }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== CHARTS ==================== */
function SimpleLineChart({ data: pts, height, color, filled }) {
  height = height || 80;
  color = color || '#047857';
  filled = filled !== false;
  if (!pts || pts.length < 2) return null;
  const vals = pts.map(p => p.value);
  const min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const w = 300, pad = 4, step = (w - pad * 2) / (pts.length - 1);
  const coords = pts.map((p, i) => ({ x: pad + i * step, y: pad + (height - pad * 2) * (1 - (p.value - min) / range) }));
  const path = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c.x + ',' + c.y).join(' ');
  const area = filled ? path + ' L' + coords[coords.length-1].x + ',' + (height-pad) + ' L' + pad + ',' + (height-pad) + ' Z' : '';
  const gId = 'lc-' + color.replace('#','') + '-' + height;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} style={{ width: '100%', height, display: 'block' }}>
      <defs><linearGradient id={gId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.3" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {filled && <path d={area} fill={`url(#${gId})`} />}
      <path d={path} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="4" fill={color} />
    </svg>
  );
}

function SimpleBarChart({ data: items, height, colorFn, labelFn }) {
  height = height || 120;
  if (!items || !items.length) return null;
  const max = Math.max(...items.map(i => Math.abs(i.value)), 1);
  const w = 300, barW = (w - 20) / items.length - 6;
  return (
    <svg viewBox={`0 0 ${w} ${height + 20}`} style={{ width: '100%', height: height + 20, display: 'block' }}>
      {items.map((it, i) => {
        const h = (Math.abs(it.value) / max) * height;
        const x = 10 + i * (barW + 6);
        const y = it.value >= 0 ? height - h : height;
        const col = colorFn ? colorFn(it) : (it.value >= 0 ? '#047857' : '#b91c1c');
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={h} rx="4" fill={col} opacity="0.9" />
            {labelFn && <text x={x + barW/2} y={height + 14} textAnchor="middle" fontSize="9" fill="#9e9891">{labelFn(it)}</text>}
          </g>
        );
      })}
    </svg>
  );
}

function DualBarChart({ data: items, height }) {
  height = height || 140;
  if (!items || !items.length) return null;
  const max = Math.max(...items.flatMap(i => [i.income, i.expense]), 1);
  const w = 300, gW = (w - 20) / items.length, barW = (gW - 6) / 2;
  return (
    <svg viewBox={`0 0 ${w} ${height + 20}`} style={{ width: '100%', height: height + 20, display: 'block' }}>
      {items.map((it, i) => {
        const hi = (it.income / max) * height, he = (it.expense / max) * height;
        const x = 10 + i * gW + (gW - barW * 2 - 2) / 2;
        return (
          <g key={i}>
            <rect x={x} y={height - hi} width={barW} height={hi} rx="3" fill="#047857" opacity="0.9" />
            <rect x={x + barW + 2} y={height - he} width={barW} height={he} rx="3" fill="#b91c1c" opacity="0.9" />
            <text x={x + barW} y={height + 14} textAnchor="middle" fontSize="9" fill="#9e9891">{it.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function HBars({ items, maxItems }) {
  maxItems = maxItems || 8;
  const d = items.slice(0, maxItems);
  const max = Math.max(...d.map(i => i.amount), 1);
  const colors = ['#047857','#059669','#10b981','#34d399','#6ee7b7','#a7f3d0','#d1fae5','#ecfdf5'];
  return (
    <div className="space-y-2">
      {d.map((it, i) => (
        <div key={it.category}>
          <div className="flex justify-between items-baseline text-[12px] mb-1">
            <span className="truncate pr-2 font-medium">{it.category}</span>
            <span className="font-serif text-sm font-medium">
              {fmtShort(it.amount)}<span className="text-[10px] ml-1.5" style={{ color: '#9e9891' }}>{(it.pct * 100).toFixed(0)}%</span>
            </span>
          </div>
          <div className="h-2 rounded-full" style={{ background: '#f4efe5' }}>
            <div className="h-full rounded-full" style={{ width: `${(it.amount / max) * 100}%`, background: colors[i] || '#d1d5db' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Charts({ data, onBack }) {
  const monthly = useMemo(() => computeMonthlyIE(data, 6), [data]);
  const nwH = useMemo(() => computeNWHistory(data), [data]);
  const eb = useMemo(() => computeExpenseByCategory(data), [data]);
  const cp = useMemo(() => computeCumPnl(data.trades), [data.trades]);
  const pbd = useMemo(() => computePnlByDay(data.trades), [data.trades]);
  const savings = monthly.map(m => ({ value: m.savings, label: m.label }));
  const nwPts = nwH.map(h => ({ value: h.value, label: fmtMonthShort(h.month) }));

  return (
    <div>
      <SubHeader title="Графики" subtitle="Визуализация данных" onBack={onBack} />
      <div className="px-4 pb-4 space-y-3">
        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="flex justify-between items-baseline mb-2">
            <div>
              <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>КАПИТАЛ · 12 МЕС</div>
              <div className="font-serif text-2xl font-medium mt-0.5" style={{ letterSpacing: '-0.8px' }}>
                {fmtFull(nwPts[nwPts.length - 1]?.value || 0)}
              </div>
            </div>
            {nwPts.length > 1 && (() => {
              const g = ((nwPts[nwPts.length - 1].value - nwPts[0].value) / nwPts[0].value) * 100;
              return (
                <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: g >= 0 ? '#ecfdf5' : '#fef2f2', color: g >= 0 ? '#047857' : '#b91c1c' }}>
                  {g >= 0 ? '↑' : '↓'} {Math.abs(g).toFixed(1)}%
                </div>
              );
            })()}
          </div>
          <SimpleLineChart data={nwPts} height={80} color="#047857" />
          <div className="flex justify-between mt-1 text-[9px]" style={{ color: '#9e9891' }}>
            {nwPts.filter((_, i) => i % 2 === 0).map((p, i) => <span key={i}>{p.label}</span>)}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="flex justify-between items-center mb-2">
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ДОХОДЫ vs РАСХОДЫ · 6 МЕС</div>
            <div className="flex gap-3 text-[10px]">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{ background: '#047857' }} /><span>Доход</span></div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{ background: '#b91c1c' }} /><span>Расход</span></div>
            </div>
          </div>
          <DualBarChart data={monthly} height={140} />
        </div>

        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>СБЕРЕЖЕНИЯ · МЕС</div>
          <SimpleBarChart data={savings} height={120} colorFn={(it) => it.value >= 0 ? '#047857' : '#b91c1c'} labelFn={(it) => it.label} />
        </div>

        {eb.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="flex justify-between items-baseline mb-3">
              <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>РАСХОДЫ ПО КАТЕГОРИЯМ · МЕС</div>
              <div className="text-[11px] font-serif">Всего: {fmtShort(eb.reduce((s, i) => s + i.amount, 0))}</div>
            </div>
            <HBars items={eb} maxItems={8} />
          </div>
        )}

        {cp.length > 1 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="flex justify-between items-baseline mb-2">
              <div>
                <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>ТРЕЙДИНГ · НАРАСТАЮЩИЙ P&L</div>
                <div className="font-serif text-2xl font-medium mt-0.5" style={{ color: cp[cp.length - 1].value >= 0 ? '#047857' : '#b91c1c', letterSpacing: '-0.8px' }}>
                  {cp[cp.length - 1].value >= 0 ? '+' : '−'}{fmt(Math.abs(cp[cp.length - 1].value))}
                </div>
              </div>
              <div className="text-[11px]" style={{ color: '#9e9891' }}>{cp.length} сделок</div>
            </div>
            <SimpleLineChart data={cp} height={80} color={cp[cp.length - 1].value >= 0 ? '#047857' : '#b91c1c'} />
          </div>
        )}

        {pbd.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
            <div className="text-[11px] font-semibold tracking-wider mb-3" style={{ color: '#9e9891' }}>P&L ПО ДНЯМ НЕДЕЛИ</div>
            <SimpleBarChart data={pbd.map(d => ({ value: d.pnl, day: d.day }))} height={100} colorFn={(it) => it.value >= 0 ? '#047857' : '#b91c1c'} labelFn={(it) => it.day} />
            <div className="mt-2 text-[10px] text-center" style={{ color: '#9e9891' }}>
              Лучший день: <strong style={{ color: '#047857' }}>{pbd.reduce((a, b) => a.pnl > b.pnl ? a : b).day}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== EXPORT / IMPORT ==================== */
function ExportImport({ data, save, onBack }) {
  const fileInput = useRef(null);
  const [msg, setMsg] = useState(null);

  const showMsg = (m, isError) => {
    setMsg({ text: m, error: !!isError });
    setTimeout(() => setMsg(null), 3000);
  };

  const doExport = () => {
    try {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = 'finance-backup-' + date + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showMsg('Файл скачан');
    } catch (e) {
      showMsg('Ошибка экспорта', true);
    }
  };

  const doImport = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.transactions || !imported.goals || !imported.trades) {
          showMsg('Файл неверного формата', true);
          return;
        }
        if (window.confirm('Заменить все текущие данные данными из файла? Действие необратимо.')) {
          save(imported);
          showMsg('Данные загружены');
        }
      } catch (err) {
        showMsg('Не удалось прочитать файл', true);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const txCount = (data.transactions || []).length;
  const trCount = (data.trades || []).length;
  const gCount = (data.goals || []).length;
  const iCount = (data.investments || []).length;

  return (
    <div>
      <SubHeader title="Экспорт и импорт" onBack={onBack} />
      <div className="px-4 pb-4 space-y-3">
        {msg && (
          <div className="rounded-2xl p-3 text-center text-sm font-medium" style={{ background: msg.error ? '#fef2f2' : '#ecfdf5', color: msg.error ? '#b91c1c' : '#047857', border: '1px solid ' + (msg.error ? '#fecdd3' : '#d1fae5') }}>
            {msg.text}
          </div>
        )}

        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-3" style={{ color: '#9e9891' }}>ТВОИ ДАННЫЕ</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}>
              <div className="text-[10px]" style={{ color: '#9e9891' }}>ОПЕРАЦИИ</div>
              <div className="font-serif text-xl font-medium">{txCount}</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}>
              <div className="text-[10px]" style={{ color: '#9e9891' }}>СДЕЛКИ</div>
              <div className="font-serif text-xl font-medium">{trCount}</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}>
              <div className="text-[10px]" style={{ color: '#9e9891' }}>ЦЕЛИ</div>
              <div className="font-serif text-xl font-medium">{gCount}</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: '#faf8f3' }}>
              <div className="text-[10px]" style={{ color: '#9e9891' }}>ИНВЕСТИЦИИ</div>
              <div className="font-serif text-xl font-medium">{iCount}</div>
            </div>
          </div>
        </div>

        <button onClick={doExport} className="w-full bg-white rounded-2xl p-4 border flex items-center gap-3 text-left transition active:scale-[0.98]" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#ecfdf5' }}>
            <Download size={20} style={{ color: '#047857' }} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm">Скачать резервную копию</div>
            <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>JSON-файл со всеми данными</div>
          </div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>

        <button onClick={() => fileInput.current && fileInput.current.click()} className="w-full bg-white rounded-2xl p-4 border flex items-center gap-3 text-left transition active:scale-[0.98]" style={{ borderColor: '#ebe5da' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#eef2ff' }}>
            <Upload size={20} style={{ color: '#4f46e5' }} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm">Загрузить из файла</div>
            <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>Восстановить из резервной копии</div>
          </div>
          <ChevronRight size={18} style={{ color: '#9e9891' }} />
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" onChange={doImport} style={{ display: 'none' }} />

        <div className="bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="text-[11px] font-semibold tracking-wider mb-2" style={{ color: '#9e9891' }}>💡 ЗАЧЕМ ЭТО НУЖНО</div>
          <div className="text-[12px] leading-relaxed" style={{ color: '#5a5550' }}>
            Все данные хранятся <strong>в браузере телефона</strong>. Если очистишь историю Safari или удалишь ярлык — они пропадут навсегда. Делай резервную копию раз в месяц, особенно перед обновлением приложения.
          </div>
          <div className="text-[12px] leading-relaxed mt-2" style={{ color: '#5a5550' }}>
            Файл можно сохранить в iCloud Drive, отправить себе в Telegram или на почту — надёжнее всего.
          </div>
        </div>
      </div>
    </div>
  );
}
