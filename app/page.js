"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { createClient } from "@supabase/supabase-js";
import {
  CheckCircle2,
  ChevronRight,
  CircleStop,
  Clock3,
  CreditCard,
  GraduationCap,
  Headphones,
  Layers3,
  Lock,
  LogIn,
  LogOut,
  Mail,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  UserCircle2,
  Volume2,
} from "lucide-react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const QUESTION_TYPES = ["listening", "reading", "grammar"];
const STORAGE_KEY = "toeic_focus_lab_state_v3";
const MOCK_DURATION_SECONDS = 2 * 60 * 60;

const positioningQuestions = [
  { id: "P1", level: "A1", type: "grammar", prompt: "Choose the correct sentence.", choices: ["She work in Paris.", "She works in Paris.", "She working in Paris.", "She to work in Paris."], answer: 1 },
  { id: "P2", level: "A1", type: "reading", prompt: "Read: 'The office opens at 8 a.m.' What time does it open?", choices: ["7 a.m.", "8 a.m.", "9 a.m.", "10 a.m."], answer: 1 },
  { id: "P3", level: "A2", type: "reading", prompt: "Read: 'The store closes at 7 p.m. on weekdays.' What time does it close on Tuesday?", choices: ["6 p.m.", "7 p.m.", "8 p.m.", "9 p.m."], answer: 1 },
  { id: "P4", level: "A2", type: "grammar", prompt: "We usually ___ lunch at noon.", choices: ["have", "has", "having", "had"], answer: 0 },
  { id: "P5", level: "A2", type: "listening", audioText: "Please send the document before Friday morning.", prompt: "When should the document be sent?", choices: ["Before Friday morning", "On Friday night", "Next Monday", "This afternoon only"], answer: 0 },
  { id: "P6", level: "B1", type: "listening", audioText: "The meeting has been moved from Wednesday morning to Thursday afternoon.", prompt: "When is the meeting now?", choices: ["Wednesday morning", "Thursday afternoon", "Thursday morning", "Friday afternoon"], answer: 1 },
  { id: "P7", level: "B1", type: "grammar", prompt: "If I ___ more time, I would join the workshop.", choices: ["have", "had", "will have", "am having"], answer: 1 },
  { id: "P8", level: "B1", type: "reading", prompt: "Read: 'The manager approved the request after reviewing the updated budget.' What happened first?", choices: ["The budget was updated", "The request was rejected", "The meeting ended", "The manager traveled"], answer: 0 },
  { id: "P9", level: "B1", type: "listening", audioText: "Customers who ordered online can pick up their items at the rear entrance.", prompt: "Where can customers collect their items?", choices: ["At the main desk", "At the rear entrance", "In the parking lot", "On the second floor"], answer: 1 },
  { id: "P10", level: "B2", type: "reading", prompt: "Read: 'Because demand exceeded expectations, the company increased production in the second quarter.' What happened?", choices: ["Demand fell", "Production was reduced", "Production increased", "The company closed"], answer: 2 },
  { id: "P11", level: "B2", type: "listening", audioText: "Passengers connecting to Rome should proceed directly to Gate 18 after security screening.", prompt: "What should passengers do?", choices: ["Collect baggage first", "Go to Gate 18", "Wait at Gate 8", "Visit the help desk"], answer: 1 },
  { id: "P12", level: "B2", type: "grammar", prompt: "The report must be submitted ___ the deadline stated in the contract.", choices: ["by", "between", "during", "unless"], answer: 0 },
  { id: "P13", level: "B2", type: "reading", prompt: "Read: 'Although the launch was delayed, pre-order numbers remained strong across all regions.' Which statement is correct?", choices: ["Sales interest stayed solid", "The launch happened early", "All regions cancelled orders", "Pre-orders were weak"], answer: 0 },
  { id: "P14", level: "C1", type: "grammar", prompt: "The report, ___ was submitted yesterday, still requires legal review.", choices: ["who", "which", "where", "what"], answer: 1 },
  { id: "P15", level: "C1", type: "reading", prompt: "Read: 'Although margins narrowed, recurring revenue continued to offset one-time implementation costs.' Which idea is closest?", choices: ["The company had no revenue", "Recurring revenue helped balance costs", "Implementation costs disappeared", "Margins rose sharply"], answer: 1 },
  { id: "P16", level: "C1", type: "listening", audioText: "As the tender process enters its final stage, all revised bids must be submitted no later than 5 p.m. on Thursday.", prompt: "What is required?", choices: ["Submit revised bids by Thursday 5 p.m.", "Call the finance team on Friday", "Reject all tenders immediately", "Attend a meeting next week"], answer: 0 },
  { id: "P17", level: "C1", type: "grammar", prompt: "Had the supplier informed us earlier, we ___ the schedule accordingly.", choices: ["adjust", "would adjust", "would have adjusted", "had adjusted"], answer: 2 },
  { id: "P18", level: "C2", type: "grammar", prompt: "Hardly ___ the announcement when investors began asking questions.", choices: ["the CEO had finished", "had the CEO finished", "the CEO finished", "did the CEO finish"], answer: 1 },
  { id: "P19", level: "C2", type: "reading", prompt: "Read: 'The consultant's recommendation was not so much rejected as deferred pending budget arbitration.' What is the best interpretation?", choices: ["It was approved immediately", "It was permanently refused", "It was postponed for budget review", "It was published publicly"], answer: 2 },
  { id: "P20", level: "C2", type: "listening", audioText: "Notwithstanding the provisional approval, implementation remains contingent upon regulatory alignment across all operating jurisdictions.", prompt: "What is the main point?", choices: ["Implementation depends on regulatory alignment", "Approval was fully final", "Operations will stop immediately", "Only one region is affected"], answer: 0 },
];

const MOCK_EXAMS = [
  { id: "M1", title: "TOEIC blanc · Standard 1", description: "Simulation complète Listening + Reading.", duration: MOCK_DURATION_SECONDS },
  { id: "M2", title: "TOEIC blanc · Standard 2", description: "Version alternative pour mesurer les progrès.", duration: MOCK_DURATION_SECONDS },
  { id: "M3", title: "TOEIC blanc · Focus performance", description: "Version endurance orientée vitesse et concentration.", duration: MOCK_DURATION_SECONDS },
];

function speakText(text) {
  if (typeof window !== "undefined" && "speechSynthesis" in window && text) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.94;
    utter.lang = "en-US";
    window.speechSynthesis.speak(utter);
  }
}

function levelFromPositioning(answers) {
  const correct = positioningQuestions.reduce((acc, item) => acc + (answers[item.id] === item.answer ? 1 : 0), 0);
  if (correct <= 3) return "A1";
  if (correct <= 6) return "A2";
  if (correct <= 10) return "B1";
  if (correct <= 13) return "B2";
  if (correct <= 16) return "C1";
  return "C2";
}

function createQuestion(level, idx, type) {
  const label = idx + 1;
  if (type === "listening") {
    const scripts = [
      `A short office announcement says the shipment will arrive later than expected. The correct answer is option ${String.fromCharCode(65 + (idx % 4))}.`,
      `A business conversation discusses a schedule update for a meeting room. The correct answer is option ${String.fromCharCode(65 + (idx % 4))}.`,
      `A short airport-style announcement gives gate instructions and timing. The correct answer is option ${String.fromCharCode(65 + (idx % 4))}.`,
    ];
    return {
      id: `${level}-L-${label}`,
      level,
      type,
      title: `Listening ${level} · ${label}`,
      part: "Listening practice",
      prompt: "Choose the most accurate answer after listening.",
      audioText: scripts[idx % scripts.length],
      choices: [`Option A · item ${label}`, `Option B · item ${label}`, `Option C · item ${label}`, `Option D · item ${label}`],
      answer: idx % 4,
      explanation: "Cette question travaille la compréhension de l'information utile, l'inférence courte et les réflexes d'écoute en contexte professionnel.",
    };
  }
  if (type === "grammar") {
    const prompts = [
      "Please ___ the registration form before entering the seminar room.",
      "The invoices have been ___ to the finance department.",
      "No sooner ___ the presentation started than the projector failed.",
      "All staff must comply ___ the revised safety policy.",
    ];
    const choices = [
      ["complete", "completed", "completes", "completing"],
      ["send", "sent", "sending", "sends"],
      ["had", "has", "have", "having"],
      ["with", "to", "for", "from"],
    ];
    const answers = [0, 1, 0, 0];
    const p = idx % prompts.length;
    return {
      id: `${level}-G-${label}`,
      level,
      type,
      title: `Grammar ${level} · ${label}`,
      part: "Grammar practice",
      passage: prompts[p],
      choices: choices[p],
      answer: answers[p],
      explanation: "Cette question entraîne la précision grammaticale, utile pour les parties de lecture et de complétion.",
    };
  }
  const passages = [
    "Email: The supplier confirmed the shipment will arrive one day late, so the receiving team must adapt the warehouse schedule accordingly.",
    "Memo: Customer satisfaction is high overall, but response times are still too slow during the afternoon shift.",
    "Notice: Employees attending the compliance workshop must arrive ten minutes early with a valid ID badge.",
    "Article excerpt: Automation costs rose initially, but management expects a clear efficiency gain over the next two quarters.",
  ];
  return {
    id: `${level}-R-${label}`,
    level,
    type,
    title: `Reading ${level} · ${label}`,
    part: "Reading practice",
    passage: `${passages[idx % passages.length]} Question ${label}.`,
    choices: [`Interpretation A · item ${label}`, `Interpretation B · item ${label}`, `Interpretation C · item ${label}`, `Interpretation D · item ${label}`],
    answer: (idx + 1) % 4,
    explanation: "Cette question travaille la compréhension explicite, l'inférence et la lecture rapide de documents professionnels.",
  };
}

function buildBank() {
  const bank = {};
  LEVELS.forEach((level) => {
    bank[level] = [];
    QUESTION_TYPES.forEach((type) => {
      for (let i = 0; i < 200; i += 1) bank[level].push(createQuestion(level, i, type));
    });
  });
  return bank;
}

const QUESTION_BANK = buildBank();

function buildMockExam(level, examId) {
  const source = QUESTION_BANK[level];
  const listening = source.filter((q) => q.type === "listening").slice(0, 100);
  const readingGrammar = source.filter((q) => q.type !== "listening").slice(0, 100);
  return {
    id: examId,
    title: MOCK_EXAMS.find((x) => x.id === examId)?.title || "TOEIC blanc",
    level,
    questions: [...listening, ...readingGrammar],
  };
}

function formatTimer(seconds) {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function toeicScaledScore(raw, total) {
  const pct = total ? raw / total : 0;
  return Math.max(5, Math.min(495, Math.round(5 + pct * 490)));
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function Panel({ className = "", children }) {
  return <div className={cn("rounded-[2rem] border border-slate-200 bg-white shadow-sm", className)}>{children}</div>;
}

function Button({ children, className = "", variant = "default", ...props }) {
  const styles = variant === "outline"
    ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
    : "bg-slate-950 text-white hover:bg-slate-900";
  return <button className={cn("inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-medium transition", styles, className)} {...props}>{children}</button>;
}

function Pill({ children, dark = false }) {
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", dark ? "bg-slate-950 text-white" : "border border-slate-200 bg-slate-50 text-slate-700")}>{children}</span>;
}

function TextInput(props) {
  return <input {...props} className={cn("w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm", props.className)} />;
}

function ProgressBar({ value }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-slate-200">
      <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

function SectionTitle({ eyebrow, title, text }) {
  return (
    <div className="max-w-4xl space-y-3">
      <div className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-700">{eyebrow}</div>
      <h2 className="text-3xl font-bold tracking-[-0.02em] text-slate-950 md:text-4xl">{title}</h2>
      <p className="text-base leading-7 text-slate-600">{text}</p>
    </div>
  );
}

function TopStat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-500">{label}</div>
          <div className="mt-1 text-3xl font-semibold text-slate-950">{value}</div>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700"><Icon className="h-6 w-6" /></div>
      </div>
    </div>
  );
}

function QuestionCard({ item, selected, onSelect }) {
  const isListening = item.type === "listening";
  return (
    <Panel className="overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-indigo-50 px-6 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <Pill dark>{item.level}</Pill>
          <Pill>{item.part}</Pill>
          <Pill>{item.type}</Pill>
        </div>
        <div className="mt-3 text-xl font-semibold text-slate-950">{item.title}</div>
        <div className="mt-1 text-sm leading-6 text-slate-600">{item.prompt || "Choisis la réponse la plus appropriée."}</div>
      </div>
      <div className="space-y-5 p-6">
        {isListening ? (
          <div className="rounded-3xl border border-sky-100 bg-sky-50/60 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-sky-800"><Headphones className="h-4 w-4" /> Audio simulé</div>
            <p className="text-sm leading-7 text-slate-700">Le script est lu via la synthèse vocale du navigateur pour reproduire une pratique autonome.</p>
            <Button onClick={() => speakText(item.audioText)} className="mt-4 bg-sky-700 hover:bg-sky-800"><Volume2 className="mr-2 h-4 w-4" /> Lancer l'écoute</Button>
          </div>
        ) : (
          <div className="whitespace-pre-line rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700">{item.passage}</div>
        )}
        <div className="grid gap-3">
          {item.choices.map((choice, idx) => (
            <button key={choice} onClick={() => onSelect(item.id, idx)} className={cn("rounded-2xl border p-4 text-left text-sm transition", selected === idx ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/30")}>
              <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span> {choice}
            </button>
          ))}
        </div>
        {selected !== undefined && (
          <div className={cn("rounded-3xl p-4 text-sm leading-7", selected === item.answer ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900")}>
            <div className="mb-1 font-semibold">{selected === item.answer ? "Bonne réponse" : "Correction"}</div>
            {item.explanation}
          </div>
        )}
      </div>
    </Panel>
  );
}

function PositioningCard({ item, index, selected, onSelect }) {
  return (
    <Panel className="overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-indigo-50 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">{index + 1}</div>
            <div>
              <div className="text-[0.98rem] font-bold text-slate-950">Question de positionnement</div>
              <div className="text-xs text-slate-500">{item.type} · difficulté progressive</div>
            </div>
          </div>
          <Pill dark>{item.level}</Pill>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div className="text-[1.02rem] font-semibold leading-7 text-slate-950">{item.prompt}</div>
        {item.audioText && (
          <Button variant="outline" onClick={() => speakText(item.audioText)}>
            <PlayCircle className="mr-2 h-4 w-4" /> Écouter l'audio
          </Button>
        )}
        <div className="grid gap-3">
          {item.choices.map((choice, idx) => (
            <button key={choice} onClick={() => onSelect(item.id, idx)} className={cn("rounded-2xl border p-4 text-left text-[0.98rem] leading-6 transition", selected === idx ? "border-sky-700 bg-sky-700 text-white" : "border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400 hover:bg-white")}>
              <span className="font-medium">{String.fromCharCode(65 + idx)}.</span> {choice}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function TermsPanel() {
  return (
    <Panel>
      <div className="space-y-5 p-6 text-sm leading-7 text-slate-700">
        <h3 className="text-2xl font-semibold text-slate-950">Conditions d'utilisation</h3>
        <p><strong>1. Objet.</strong> TOEIC Focus Lab est une plateforme indépendante d'entraînement inspirée du format TOEIC Listening & Reading. Les contenus sont originaux et ne constituent pas des sujets officiels ETS.</p>
        <p><strong>2. Compte.</strong> L'utilisateur garantit l'exactitude des informations fournies et conserve la confidentialité de ses identifiants.</p>
        <p><strong>3. Essai et abonnement.</strong> Une carte bancaire peut être demandée lors de l'essai gratuit de 7 jours. Sauf résiliation avant la fin de l'essai, l'abonnement affiché au moment du paiement démarre automatiquement.</p>
        <p><strong>4. Résiliation.</strong> L'utilisateur peut résilier depuis son espace client. La résiliation de la facturation réelle sera branchée sur le prestataire de paiement choisi.</p>
        <p><strong>5. Données personnelles.</strong> Les données sont utilisées pour l'accès au service, la progression pédagogique, la facturation et le support. Une politique de confidentialité distincte doit détailler les bases légales et les droits des utilisateurs.</p>
      </div>
    </Panel>
  );
}

export default function Page() {
  const [tab, setTab] = useState("home");
  const [positioningAnswers, setPositioningAnswers] = useState({});
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialStarted, setTrialStarted] = useState(false);
  const [billingAccepted, setBillingAccepted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [manualLevel, setManualLevel] = useState("A1");
  const [createAccount, setCreateAccount] = useState(true);
  const [accountCreated, setAccountCreated] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [progressMessage, setProgressMessage] = useState("");
  const [selectedMockExamId, setSelectedMockExamId] = useState(null);
  const [mockExamState, setMockExamState] = useState({ started: false, completed: false, currentIndex: 0, answers: {}, remainingSeconds: MOCK_DURATION_SECONDS });
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationRequested, setCancellationRequested] = useState(false);
  const [emailEventStatus, setEmailEventStatus] = useState("");

  const positioningComplete = Object.keys(positioningAnswers).length === positioningQuestions.length;
  const computedLevel = levelFromPositioning(positioningAnswers);
  const hasPremiumAccess = trialStarted;
  const assignedLevel = positioningComplete ? computedLevel : manualLevel;
  const currentQuestions = useMemo(() => QUESTION_BANK[assignedLevel].slice(0, 36), [assignedLevel]);
  const currentAnswered = currentQuestions.filter((q) => practiceAnswers[q.id] !== undefined).length;
  const currentScore = currentQuestions.reduce((acc, q) => acc + (practiceAnswers[q.id] === q.answer ? 1 : 0), 0);
  const currentProgress = Math.round((currentAnswered / currentQuestions.length) * 100) || 0;
  const levelStats = LEVELS.map((level) => ({ level, total: QUESTION_BANK[level].length }));
  const selectedMockExam = selectedMockExamId ? buildMockExam(assignedLevel, selectedMockExamId) : null;

  useEffect(() => {
    const saved = typeof window !== "undefined" ? safeJsonParse(localStorage.getItem(STORAGE_KEY), null) : null;
    if (saved) {
      setPositioningAnswers(saved.positioningAnswers || {});
      setPracticeAnswers(saved.practiceAnswers || {});
      setTrialStarted(!!saved.trialStarted);
      setEmail(saved.email || "");
      setLoginEmail(saved.email || "");
      setAccountCreated(!!saved.accountCreated);
      setIsLoggedIn(!!saved.isLoggedIn);
      setManualLevel(saved.manualLevel || "A1");
      setCancellationRequested(!!saved.cancellationRequested);
      setMockExamState(saved.mockExamState || { started: false, completed: false, currentIndex: 0, answers: {}, remainingSeconds: MOCK_DURATION_SECONDS });
      setSelectedMockExamId(saved.selectedMockExamId || null);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      positioningAnswers,
      practiceAnswers,
      trialStarted,
      email,
      accountCreated,
      isLoggedIn,
      manualLevel,
      cancellationRequested,
      mockExamState,
      selectedMockExamId,
    }));
  }, [positioningAnswers, practiceAnswers, trialStarted, email, accountCreated, isLoggedIn, manualLevel, cancellationRequested, mockExamState, selectedMockExamId]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const user = data?.session?.user || null;
      setAuthUser(user);
      setIsLoggedIn(!!user);
      if (user?.email) setLoginEmail(user.email);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      setAuthUser(user);
      setIsLoggedIn(!!user);
      if (user?.email) setLoginEmail(user.email);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!mockExamState.started || mockExamState.completed) return;
    const timer = setInterval(() => {
      setMockExamState((prev) => {
        if (!prev.started || prev.completed) return prev;
        if (prev.remainingSeconds <= 1) return { ...prev, remainingSeconds: 0, completed: true, started: false };
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mockExamState.started, mockExamState.completed]);

  async function persistProgress(nextPartial = {}) {
    setProgressMessage("Progression enregistrée en local.");
    if (!supabase || !authUser) return;
    const payload = {
      user_id: authUser.id,
      assigned_level: assignedLevel,
      trial_started: trialStarted,
      positioning_answers: positioningAnswers,
      practice_answers: practiceAnswers,
      mock_exam_state: mockExamState,
      cancellation_requested: cancellationRequested,
      ...nextPartial,
    };
    const { error } = await supabase.from("user_progress").upsert(payload, { onConflict: "user_id" });
    if (!error) setProgressMessage("Progression enregistrée dans la base de données.");
  }

  async function signupPersistentAccount() {
    if (!supabase) {
      setAccountCreated(true);
      setAuthMessage("Compte simulé créé localement. Branche Supabase pour un compte persistant réel.");
      return true;
    }
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { plan: "trial" } } });
    if (error) {
      setAuthMessage(error.message);
      return false;
    }
    setAccountCreated(true);
    setAuthMessage("Compte créé. Vérifie l'email de confirmation si cette option est activée dans Supabase.");
    return true;
  }

  async function loginPersistent() {
    if (!supabase) {
      const success = accountCreated && loginEmail === email && loginPassword === password;
      setIsLoggedIn(success);
      setAuthMessage(success ? "Connexion simulée réussie." : "Identifiants invalides dans la démo locale.");
      if (success) setTab("practice");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) {
      setAuthMessage(error.message);
      return;
    }
    setAuthMessage("Connexion réussie.");
    setIsLoggedIn(true);
    setTab("practice");
  }

  async function logoutPersistent() {
    if (supabase) await supabase.auth.signOut();
    setIsLoggedIn(false);
    setAuthUser(null);
    setTab("home");
  }

  async function sendTransactionalEmail(kind) {
    try {
      const response = await fetch("/api/transactional-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, email: authUser?.email || email }),
      });
      setEmailEventStatus(response.ok ? `Email transactionnel demandé : ${kind}.` : "Endpoint email non branché. Ajoute une route API plus tard.");
    } catch {
      setEmailEventStatus("Endpoint email non disponible dans cette démo.");
    }
  }

  async function requestCancellation() {
    setCancellationRequested(true);
    await persistProgress({ cancellation_requested: true, cancellation_reason: cancellationReason });
    if (supabase && authUser) {
      await supabase.from("cancellation_requests").insert({ user_id: authUser.id, reason: cancellationReason || "No reason provided" });
    }
  }

  async function startTrial() {
    if (!billingAccepted || !email || !cardName || !cardNumber) return;
    if (createAccount && (!password || password !== confirmPassword)) {
      setAuthMessage("Le mot de passe et sa confirmation doivent correspondre.");
      return;
    }
    if (createAccount) {
      const ok = await signupPersistentAccount();
      if (!ok) return;
      setLoginEmail(email);
      setLoginPassword(password);
      setIsLoggedIn(true);
    }
    setTrialStarted(true);
    setTrialOpen(false);
    setTab("practice");
    await persistProgress({ trial_started: true });
  }

  function answerPractice(id, idx) {
    setPracticeAnswers((prev) => ({ ...prev, [id]: idx }));
  }

  function startMockExam(examId) {
    setSelectedMockExamId(examId);
    setMockExamState({ started: true, completed: false, currentIndex: 0, answers: {}, remainingSeconds: MOCK_DURATION_SECONDS });
  }

  function answerMock(questionId, idx) {
    setMockExamState((prev) => ({ ...prev, answers: { ...prev.answers, [questionId]: idx } }));
  }

  function nextMockQuestion() {
    if (!selectedMockExam) return;
    setMockExamState((prev) => {
      const isLast = prev.currentIndex >= selectedMockExam.questions.length - 1;
      return isLast ? { ...prev, completed: true, started: false } : { ...prev, currentIndex: prev.currentIndex + 1 };
    });
  }

  function finishMockExam() {
    setMockExamState((prev) => ({ ...prev, completed: true, started: false }));
  }

  const mockMetrics = useMemo(() => {
    if (!selectedMockExam) return null;
    const listeningQs = selectedMockExam.questions.slice(0, 100);
    const readingQs = selectedMockExam.questions.slice(100);
    const listeningRaw = listeningQs.reduce((acc, q) => acc + (mockExamState.answers[q.id] === q.answer ? 1 : 0), 0);
    const readingRaw = readingQs.reduce((acc, q) => acc + (mockExamState.answers[q.id] === q.answer ? 1 : 0), 0);
    const listeningScaled = toeicScaledScore(listeningRaw, listeningQs.length);
    const readingScaled = toeicScaledScore(readingRaw, readingQs.length);
    return { listeningRaw, readingRaw, listeningScaled, readingScaled, total: listeningScaled + readingScaled };
  }, [selectedMockExam, mockExamState.answers]);

  const currentMockQuestion = selectedMockExam?.questions?.[mockExamState.currentIndex];

  const navItems = [["home", "Accueil"], ["placement", "Test de niveau"], ["practice", "Exercices"], ["mock", "Examens blancs"], ["pricing", "Abonnement"], ["login", "Se connecter"], ["account", "Mon compte"], ["terms", "Conditions"]];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="relative overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(99,102,241,0.12),_transparent_26%),linear-gradient(180deg,#ffffff,rgba(248,250,252,0.96))]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:28px_28px] opacity-50" />
        <div className="relative mx-auto max-w-7xl px-6 py-5 lg:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-slate-950 text-white shadow-lg shadow-sky-200"><GraduationCap className="h-7 w-7" /></div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-700">TOEIC Training Platform</div>
                <div className="text-[1.65rem] font-bold tracking-[-0.02em] text-slate-950">TOEIC Focus Lab</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {navItems.map(([key, label]) => (
                <Button key={key} variant={tab === key ? "default" : "outline"} onClick={() => setTab(key)} className={tab === key ? "bg-slate-950 text-white" : ""}>{label}</Button>
              ))}
              {isLoggedIn ? (
                <Button onClick={logoutPersistent} variant="outline"><LogOut className="mr-2 h-4 w-4" /> Déconnexion</Button>
              ) : (
                <Button onClick={() => setTrialOpen(true)} className="bg-sky-700 hover:bg-sky-800">Débloquer 7 jours gratuits</Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl space-y-12 px-6 py-10 lg:px-10 lg:py-14">
        {tab === "home" && (
          <div className="space-y-12">
            <section className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2 text-sm text-sky-800 shadow-sm"><Sparkles className="h-4 w-4" /> Plateforme d'entraînement TOEIC Listening & Reading</div>
                <div className="space-y-5">
                  <h1 className="max-w-4xl text-5xl font-bold tracking-[-0.03em] text-slate-950 md:text-6xl">Une vraie interface d'exercices, de niveau débutant à avancé.</h1>
                  <p className="max-w-3xl text-lg leading-8 text-slate-600">Test de positionnement, parcours recommandés, sauvegarde de progression, compte persistant prêt pour Supabase, examens blancs et score TOEIC simulé.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <TopStat label="Questions par niveau" value="600" icon={Layers3} />
                  <TopStat label="Niveaux couverts" value="A1 → C2" icon={Target} />
                  <TopStat label="Examens blancs" value="200 q." icon={Trophy} />
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => setTab("placement")}>Passer le test de niveau <ChevronRight className="ml-2 h-4 w-4" /></Button>
                  <Button onClick={() => setTab("mock")} variant="outline">Voir les examens blancs</Button>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
                <Panel className="shadow-xl shadow-sky-100/60">
                  <div className="space-y-6 p-7">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-slate-500">Niveau assigné</div>
                        <div className="mt-1 text-4xl font-bold tracking-[-0.03em] text-slate-950">{hasPremiumAccess && positioningComplete ? assignedLevel : "Verrouillé"}</div>
                      </div>
                      <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-sky-600 to-indigo-600 text-white"><Trophy className="h-8 w-8" /></div>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-500"><span>Progression niveau actuel</span><span>{hasPremiumAccess ? `${currentProgress}%` : "Verrouillé"}</span></div>
                      <ProgressBar value={hasPremiumAccess ? currentProgress : 0} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Questions visibles</div><div className="mt-1 text-2xl font-semibold">{hasPremiumAccess ? 36 : "—"}</div></div>
                      <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Banque totale</div><div className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950">{hasPremiumAccess ? QUESTION_BANK[assignedLevel].length : "—"}</div></div>
                    </div>
                    <div className="rounded-3xl border border-sky-100 bg-sky-50 p-5 text-sm leading-7 text-slate-700">
                      {supabase ? "Mode production prêt : auth et base de données peuvent être branchées sur Supabase." : "Mode démo locale : progression persistée en localStorage. Branche Supabase pour un backend réel."}
                    </div>
                  </div>
                </Panel>
              </motion.div>
            </section>
          </div>
        )}

        {tab === "placement" && (
          <div className="space-y-10">
            <SectionTitle eyebrow="Placement test" title="Passe le test de positionnement" text="Réponds aux questions ci-dessous pour débloquer ensuite ton niveau estimé et ton plan d'entraînement premium après activation de l'essai gratuit." />
            <div className="grid gap-6 xl:grid-cols-[0.32fr_0.68fr]">
              <Panel className="h-fit overflow-hidden">
                <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-sky-900 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-[0.28em] text-sky-200">Évaluation initiale</div>
                      <div className="mt-2 text-[1.7rem] font-bold tracking-[-0.02em]">Débloque ton diagnostic</div>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10"><Lock className="h-7 w-7" /></div>
                  </div>
                </div>
                <div className="space-y-5 p-6">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-500"><span>Avancement du test</span><span>{Object.keys(positioningAnswers).length}/{positioningQuestions.length}</span></div>
                    <ProgressBar value={Math.round((Object.keys(positioningAnswers).length / positioningQuestions.length) * 100) || 0} />
                  </div>
                  <div className="grid gap-3">
                    <div className="rounded-2xl border border-slate-200 p-4"><div className="text-sm text-slate-500">Résultat</div><div className="mt-1 text-lg font-semibold text-slate-950">{hasPremiumAccess && positioningComplete ? computedLevel : "Verrouillé jusqu'à l'essai gratuit"}</div></div>
                    <div className="rounded-2xl border border-slate-200 p-4"><div className="text-sm text-slate-500">Plan d'entraînement</div><div className="mt-1 text-lg font-semibold text-slate-950">{hasPremiumAccess && positioningComplete ? `Programme ${computedLevel} débloqué` : "Visible après activation"}</div></div>
                  </div>
                  <div className="rounded-3xl border border-sky-100 bg-sky-50 p-4 text-sm leading-7 text-slate-700">Termine le test puis active l'essai gratuit pour voir ton niveau estimé, ton parcours recommandé et toutes tes séries d'exercices.</div>
                  <Button onClick={() => setTrialOpen(true)} className="w-full bg-sky-700 hover:bg-sky-800"><CreditCard className="mr-2 h-4 w-4" /> Activer 7 jours gratuits</Button>
                  <div className="text-xs leading-6 text-slate-500">Essai gratuit de 7 jours, puis 47 € toutes les 2 semaines sauf résiliation avant la fin de l'essai.</div>
                </div>
              </Panel>
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {positioningQuestions.map((item, index) => <PositioningCard key={item.id} item={item} index={index} selected={positioningAnswers[item.id]} onSelect={(id, idx) => setPositioningAnswers((prev) => ({ ...prev, [id]: idx }))} />)}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "practice" && (
          <div className="space-y-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionTitle eyebrow="Exercises" title={hasPremiumAccess && positioningComplete ? `Entraînement recommandé · ${assignedLevel}` : "Plan d'entraînement verrouillé"} text={hasPremiumAccess && positioningComplete ? "Après le test de positionnement, la plateforme met en avant le niveau estimé. Chaque niveau dispose d'une banque générée de 600 questions : 200 listening, 200 reading et 200 grammar." : "Active l'essai gratuit pour afficher le niveau estimé, le parcours recommandé et les exercices associés."} />
              <div className="w-full max-w-xs space-y-2">
                <div className="text-sm font-medium text-slate-700">Changer de niveau manuellement</div>
                <select value={manualLevel} onChange={(e) => setManualLevel(e.target.value)} disabled={!hasPremiumAccess || !positioningComplete} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm disabled:bg-slate-100">
                  {LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </div>
            </div>
            <div className="grid gap-6 xl:grid-cols-[0.3fr_0.7fr]">
              <div className="space-y-6">
                <Panel>
                  <div className="space-y-5 p-6">
                    <h3 className="text-xl font-semibold text-slate-950">Tableau de bord</h3>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-500"><span>Progression</span><span>{hasPremiumAccess && positioningComplete ? `${currentProgress}%` : "Verrouillé"}</span></div>
                      <ProgressBar value={hasPremiumAccess && positioningComplete ? currentProgress : 0} />
                    </div>
                    <div className="grid gap-4">
                      <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Répondues</div><div className="mt-1 text-2xl font-semibold">{hasPremiumAccess && positioningComplete ? `${currentAnswered}/36` : "Verrouillé"}</div></div>
                      <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Score</div><div className="mt-1 text-2xl font-semibold">{hasPremiumAccess && positioningComplete ? `${currentScore}/36` : "Verrouillé"}</div></div>
                      <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Sauvegarde</div><div className="mt-1 text-sm font-medium text-slate-700">{progressMessage || "Prête"}</div></div>
                    </div>
                    <Button onClick={() => persistProgress()}>Sauvegarder la progression</Button>
                  </div>
                </Panel>
                <Panel>
                  <div className="space-y-3 p-6">
                    <h3 className="text-xl font-semibold text-slate-950">Volume par niveau</h3>
                    {levelStats.map(({ level, total }) => (
                      <div key={level} className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                        <span className="font-medium text-slate-800">{level}</span>
                        <Pill dark>{hasPremiumAccess && positioningComplete ? `${total} questions` : "Accès après essai"}</Pill>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
              <div className="space-y-8">
                {hasPremiumAccess && positioningComplete ? (
                  <div className="space-y-6">
                    {currentQuestions.map((item) => <QuestionCard key={item.id} item={item} selected={practiceAnswers[item.id]} onSelect={answerPractice} />)}
                  </div>
                ) : (
                  <Panel className="overflow-hidden">
                    <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-sky-900 p-6 text-white">
                      <div className="flex items-center justify-between"><div><div className="text-xs uppercase tracking-[0.3em] text-sky-200">Contenu premium</div><div className="mt-2 text-2xl font-semibold">Plan d'entraînement verrouillé</div></div><div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10"><Lock className="h-7 w-7" /></div></div>
                    </div>
                    <div className="space-y-5 p-6">
                      <p className="text-sm leading-7 text-slate-600">Active l'essai gratuit pour voir ton niveau estimé, ton programme personnalisé et la banque d'exercices correspondante.</p>
                      <Button onClick={() => setTrialOpen(true)} className="bg-sky-700 hover:bg-sky-800"><CreditCard className="mr-2 h-4 w-4" /> Activer l'essai gratuit</Button>
                    </div>
                  </Panel>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "mock" && (
          <div className="space-y-10">
            <SectionTitle eyebrow="Mock exams" title="Passe un examen blanc comme au TOEIC" text="Les examens blancs sont réservés aux utilisateurs ayant activé l'essai gratuit ou disposant d'un accès premium. Ils simulent une session longue avec timer, navigation question par question et score final TOEIC simulé." />
            {trialStarted ? (
              <div className="space-y-6">
                {!mockExamState.started && !mockExamState.completed && (
                  <div className="grid gap-6 lg:grid-cols-3">
                    {MOCK_EXAMS.map((exam) => (
                      <Panel key={exam.id} className="overflow-hidden">
                        <div className="border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-indigo-50 px-6 py-5">
                          <div className="text-xl font-semibold text-slate-950">{exam.title}</div>
                          <div className="mt-1 text-sm text-slate-500">2 heures simulées · 200 questions</div>
                        </div>
                        <div className="space-y-5 p-6">
                          <p className="text-sm leading-7 text-slate-600">{exam.description}</p>
                          <Button onClick={() => startMockExam(exam.id)}>Commencer l'examen</Button>
                        </div>
                      </Panel>
                    ))}
                  </div>
                )}

                {mockExamState.started && selectedMockExam && currentMockQuestion && (
                  <div className="grid gap-6 xl:grid-cols-[0.3fr_0.7fr]">
                    <Panel className="h-fit">
                      <div className="space-y-5 p-6">
                        <h3 className="text-xl font-semibold text-slate-950">Session en cours</h3>
                        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5"><div className="text-sm text-slate-500">Examen</div><div className="mt-1 text-lg font-semibold text-slate-950">{selectedMockExam.title}</div></div>
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="mb-2 flex items-center gap-2 text-sm text-slate-500"><Clock3 className="h-4 w-4" /> Temps restant</div><div className="text-3xl font-semibold text-slate-950">{formatTimer(mockExamState.remainingSeconds)}</div></div>
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Question</div><div className="mt-1 text-2xl font-semibold text-slate-950">{mockExamState.currentIndex + 1} / {selectedMockExam.questions.length}</div></div>
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Progression</div><div className="mt-2"><ProgressBar value={Math.round(((mockExamState.currentIndex + 1) / selectedMockExam.questions.length) * 100)} /></div></div>
                        <Button onClick={finishMockExam} variant="outline"><CircleStop className="mr-2 h-4 w-4" /> Terminer maintenant</Button>
                      </div>
                    </Panel>
                    <div className="space-y-4 xl:col-span-1">
                      <QuestionCard item={currentMockQuestion} selected={mockExamState.answers[currentMockQuestion.id]} onSelect={answerMock} />
                      <Button onClick={nextMockQuestion} className="bg-sky-700 hover:bg-sky-800">Question suivante</Button>
                    </div>
                  </div>
                )}

                {mockExamState.completed && selectedMockExam && mockMetrics && (
                  <div className="space-y-6">
                    <Panel className="overflow-hidden">
                      <div className="bg-gradient-to-r from-emerald-600 to-sky-700 p-6 text-white">
                        <div className="text-xs uppercase tracking-[0.28em] text-white/80">Résultat final</div>
                        <div className="mt-2 text-3xl font-semibold">Score TOEIC simulé : {mockMetrics.total}</div>
                      </div>
                      <div className="grid gap-4 p-6 md:grid-cols-3">
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Listening</div><div className="mt-1 text-3xl font-semibold text-slate-950">{mockMetrics.listeningScaled}</div><div className="mt-1 text-sm text-slate-500">{mockMetrics.listeningRaw}/100 brutes</div></div>
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Reading</div><div className="mt-1 text-3xl font-semibold text-slate-950">{mockMetrics.readingScaled}</div><div className="mt-1 text-sm text-slate-500">{mockMetrics.readingRaw}/100 brutes</div></div>
                        <div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm text-slate-500">Total</div><div className="mt-1 text-3xl font-semibold text-slate-950">{mockMetrics.total}</div><div className="mt-1 text-sm text-slate-500">Échelle simulée 10–990</div></div>
                      </div>
                    </Panel>
                    <Button onClick={() => { setMockExamState({ started: false, completed: false, currentIndex: 0, answers: {}, remainingSeconds: MOCK_DURATION_SECONDS }); setSelectedMockExamId(null); }}>Revenir aux examens blancs</Button>
                  </div>
                )}
              </div>
            ) : (
              <Panel className="overflow-hidden">
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-sky-900 p-6 text-white">
                  <div className="flex items-center justify-between"><div><div className="text-xs uppercase tracking-[0.3em] text-sky-200">Fonction premium</div><div className="mt-2 text-2xl font-semibold">Examens blancs verrouillés</div></div><div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10"><Lock className="h-7 w-7" /></div></div>
                </div>
                <div className="space-y-5 p-6">
                  <p className="text-sm leading-7 text-slate-600">Active l'essai gratuit pour accéder aux examens blancs, simuler une vraie session TOEIC et mesurer tes performances sur un format long.</p>
                  <Button onClick={() => setTrialOpen(true)} className="bg-sky-700 hover:bg-sky-800"><CreditCard className="mr-2 h-4 w-4" /> Activer l'essai gratuit</Button>
                </div>
              </Panel>
            )}
          </div>
        )}

        {tab === "pricing" && (
          <div className="space-y-10">
            <SectionTitle eyebrow="Subscription" title="Tunnel d'essai gratuit avec affichage clair" text="Le prix, la fréquence de facturation et la date du premier paiement doivent être visibles et acceptés explicitement." />
            <div className="grid gap-6 lg:grid-cols-[0.7fr_0.3fr]">
              <Panel>
                <div className="space-y-6 p-8">
                  <Pill dark>Premium access</Pill>
                  <div><div className="text-5xl font-semibold text-slate-950">47 €<span className="text-lg font-normal text-slate-500"> / 2 semaines</span></div><p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">Essai gratuit de 7 jours avec carte bancaire requise. Sauf résiliation avant la fin de l'essai, l'abonnement débute automatiquement puis se renouvelle toutes les 2 semaines.</p></div>
                  <div className="grid gap-4 md:grid-cols-2">{["Test de positionnement inclus", "Parcours recommandés A1 à C2", "Banque 600 questions par niveau", "Listening, reading, grammar", "Suivi de progression", "Résiliation à tout moment"].map((item) => <div key={item} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> {item}</div>)}</div>
                  <Button onClick={() => setTrialOpen(true)}>Activer l'essai gratuit</Button>
                </div>
              </Panel>
              <Panel>
                <div className="space-y-5 p-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-sky-50 text-sky-700"><CreditCard className="h-7 w-7" /></div>
                  <h3 className="text-xl font-semibold">Implémentation réelle</h3>
                  <p className="text-sm leading-7 text-slate-600">Le paiement réel reste à brancher avec Stripe Billing. Le reste du produit peut fonctionner avec Supabase + endpoint serveur pour les emails.</p>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">Ne stocke jamais toi-même les cartes et ne masque jamais le prix.</div>
                </div>
              </Panel>
            </div>
          </div>
        )}

        {tab === "login" && (
          <div className="space-y-10">
            <SectionTitle eyebrow="Connexion" title="Accède à ton espace d'entraînement" text="Reconnecte-toi pour retrouver ton essai, ton abonnement actif et tes séries d'exercices personnalisées." />
            <div className="mx-auto max-w-2xl">
              <Panel className="overflow-hidden">
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-sky-900 p-6 text-white">
                  <div className="flex items-center justify-between"><div><div className="text-xs uppercase tracking-[0.28em] text-sky-200">Espace membre</div><div className="mt-2 text-2xl font-semibold">Se connecter</div></div><div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10"><Lock className="h-7 w-7" /></div></div>
                </div>
                <div className="space-y-5 p-6">
                  <div className="grid gap-2"><label className="text-sm font-medium">Email</label><TextInput value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="vous@exemple.com" /></div>
                  <div className="grid gap-2"><label className="text-sm font-medium">Mot de passe</label><TextInput type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Ton mot de passe" /></div>
                  <Button onClick={loginPersistent} className="w-full bg-sky-700 hover:bg-sky-800"><LogIn className="mr-2 h-4 w-4" /> Se connecter</Button>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">{authMessage || (accountCreated ? (isLoggedIn ? "Connexion active. Ton espace premium est accessible." : "Un compte a été créé pendant l'inscription. Utilise les mêmes identifiants pour te reconnecter.") : "Aucun compte simulé n'existe encore. Active d'abord l'essai gratuit avec l'option de création de compte.")}</div>
                </div>
              </Panel>
            </div>
          </div>
        )}

        {tab === "account" && (
          <div className="space-y-10">
            <SectionTitle eyebrow="Account" title="Gère ton compte, tes emails et ta résiliation" text="Espace membre avec compte persistant, sauvegarde, emails transactionnels et demande de résiliation." />
            <div className="grid gap-6 lg:grid-cols-2">
              <Panel>
                <div className="space-y-4 p-6 text-sm text-slate-700">
                  <h3 className="text-xl font-semibold text-slate-950">Profil</h3>
                  <div className="flex items-center gap-3"><UserCircle2 className="h-5 w-5" /> {authUser?.email || email || "Aucun email"}</div>
                  <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5" /> {supabase ? "Compte prêt pour auth sécurisée via Supabase Auth" : "Mode démo locale"}</div>
                  <Button onClick={() => persistProgress()}>Sauvegarder mes données</Button>
                </div>
              </Panel>
              <Panel>
                <div className="space-y-4 p-6 text-sm text-slate-700">
                  <h3 className="text-xl font-semibold text-slate-950">Emails transactionnels</h3>
                  <p>Ces boutons appellent un endpoint serveur sécurisé à brancher plus tard pour l'envoi réel d'emails.</p>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline" onClick={() => sendTransactionalEmail("welcome")}><Mail className="mr-2 h-4 w-4" /> Email de bienvenue</Button>
                    <Button variant="outline" onClick={() => sendTransactionalEmail("progress")}><Mail className="mr-2 h-4 w-4" /> Email de progression</Button>
                    <Button variant="outline" onClick={() => sendTransactionalEmail("cancellation")}><Mail className="mr-2 h-4 w-4" /> Email de résiliation</Button>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">{emailEventStatus || "Aucun envoi demandé pour le moment."}</div>
                </div>
              </Panel>
              <Panel className="lg:col-span-2">
                <div className="space-y-4 p-6 text-sm text-slate-700">
                  <h3 className="text-xl font-semibold text-slate-950">Portail de résiliation</h3>
                  <p>Ce portail enregistre une demande de résiliation côté produit. La résiliation de facturation réelle sera branchée sur Stripe Billing plus tard.</p>
                  <TextInput value={cancellationReason} onChange={(e) => setCancellationReason(e.target.value)} placeholder="Pourquoi souhaites-tu résilier ?" />
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={requestCancellation}><CircleStop className="mr-2 h-4 w-4" /> Demander la résiliation</Button>
                    <Pill dark>{cancellationRequested ? "Résiliation demandée" : "Compte actif"}</Pill>
                  </div>
                </div>
              </Panel>
            </div>
          </div>
        )}

        {tab === "terms" && (<div className="space-y-8"><SectionTitle eyebrow="Legal" title="Base contractuelle à faire valider" text="Le texte ci-dessous est une base de travail. Avant lancement, ajoute aussi les mentions légales et la politique de confidentialité." /><TermsPanel /></div>)}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-500 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>© 2026 TOEIC Focus Lab · Plateforme indépendante d'entraînement.</div>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setTab("terms")} className="hover:text-slate-900">Conditions</button>
            <button onClick={() => setTab("pricing")} className="hover:text-slate-900">Abonnement</button>
            <button onClick={() => setTab("placement")} className="hover:text-slate-900">Test de niveau</button>
            <button onClick={() => setTab("practice")} className="hover:text-slate-900">Exercices</button>
            <button onClick={() => setTab("mock")} className="hover:text-slate-900">Examens blancs</button>
            <button onClick={() => setTab("login")} className="hover:text-slate-900">Se connecter</button>
          </div>
        </div>
      </footer>

      {trialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-6 space-y-2">
              <h3 className="text-2xl font-semibold text-slate-950">Activer 7 jours gratuits</h3>
              <p className="leading-7 text-slate-600">Carte bancaire requise. Après l'essai gratuit de 7 jours, l'abonnement passe à 47 € toutes les 2 semaines sauf résiliation avant la date de première facturation.</p>
            </div>
            <div className="grid gap-4 py-2">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                <div className="font-semibold text-slate-950">Créer un compte pour les prochaines connexions</div>
                <div>Active cette option pour enregistrer tes identifiants et retrouver ton accès après paiement.</div>
                <label className="mt-3 flex items-start gap-3 text-sm leading-6 text-slate-700"><input type="checkbox" className="mt-1" checked={createAccount} onChange={(e) => setCreateAccount(e.target.checked)} /> Je veux créer un compte avec email et mot de passe pour me reconnecter plus tard.</label>
              </div>
              <div className="grid gap-2"><label className="text-sm font-medium">Email</label><TextInput value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" /></div>
              {createAccount && (
                <>
                  <div className="grid gap-2"><label className="text-sm font-medium">Mot de passe</label><TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Crée un mot de passe" /></div>
                  <div className="grid gap-2"><label className="text-sm font-medium">Confirmer le mot de passe</label><TextInput type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirme ton mot de passe" /></div>
                </>
              )}
              <div className="grid gap-2"><label className="text-sm font-medium">Nom sur la carte</label><TextInput value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Jane Doe" /></div>
              <div className="grid gap-2"><label className="text-sm font-medium">Numéro de carte</label><TextInput value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="4242 4242 4242 4242" /></div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700"><div><strong>Essai gratuit :</strong> 7 jours</div><div><strong>Puis :</strong> 47 € toutes les 2 semaines</div><div><strong>Première facturation :</strong> à l'issue de l'essai sauf résiliation</div></div>
              <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4 text-sm leading-6 text-slate-700"><input type="checkbox" className="mt-1" checked={billingAccepted} onChange={(e) => setBillingAccepted(e.target.checked)} /> Je reconnais avoir lu et accepté l'essai gratuit de 7 jours puis la facturation de 47 € toutes les 2 semaines sauf résiliation avant la fin de l'essai.</label>
              <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-xs leading-6 text-slate-600">Démo front-end + backend-ready. En production, branche Stripe Billing pour la facturation réelle, Supabase pour la persistance, et une route API pour les emails transactionnels.</div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={() => setTrialOpen(false)}>Annuler</Button>
              <Button onClick={startTrial}>Démarrer l'essai</Button>
            </div>
          </div>
        </div>
      )}

      {trialStarted && (
        <div className="fixed bottom-6 right-6 max-w-md rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-xl shadow-sky-100">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Essai activé</div>
          <p className="text-sm leading-6 text-slate-600">Ton essai gratuit a été simulé. {accountCreated ? "Le compte utilisateur a aussi été simulé pour permettre une reconnexion future." : "Aucun compte n'a été créé."} En production, Stripe gérera la date exacte de première facturation.</p>
        </div>
      )}
    </div>
  );
}
