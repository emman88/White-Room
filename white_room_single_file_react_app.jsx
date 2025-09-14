import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// White Room — Single-file React App
// - Tailwind CSS is expected to be available in the host project
// - Uses framer-motion, recharts, lucide-react/shadcn may be used optionally
// - This is a single-file component (default export) designed for preview in a React app

// Purpose: a cognitive training / intelligence-improvement web app inspired by the "White Room" concept
// Note: No physical training features. Focuses on measurable/trackable cognitive exercises, modules, and analytics.

// ----------------------------
// Mock exercise modules & sample exercises
// ----------------------------
const MODULES = [
  {
    id: "logical",
    title: "Logical & Mathematical",
    desc: "Problem solving, numerical reasoning, formal logic and puzzles.",
    exercises: [
      { id: "lm-1", title: "Number Series", instructions: "Find the next number in the series." },
      { id: "lm-2", title: "Logic Grid", instructions: "Solve the mini logic grid." },
    ],
  },
  {
    id: "linguistic",
    title: "Linguistic",
    desc: "Vocabulary, reading comprehension, argument analysis.",
    exercises: [
      { id: "lg-1", title: "Word Roots", instructions: "Identify meanings from roots and affixes." },
      { id: "lg-2", title: "Quick Comprehension", instructions: "Read short passages and answer questions." },
    ],
  },
  {
    id: "spatial",
    title: "Spatial",
    desc: "Mental rotation, map navigation, visual puzzles.",
    exercises: [
      { id: "sp-1", title: "Rotation Test", instructions: "Decide which rotated shape matches." },
    ],
  },
  {
    id: "memory",
    title: "Memory",
    desc: "Working memory, long-term recall, spaced repetition flashcards.",
    exercises: [
      { id: "mem-1", title: "N-Back (1-3)", instructions: "Try the adaptive n-back memory challenge." },
      { id: "mem-2", title: "Flashcards", instructions: "Review or create spaced-repetition flashcards." },
    ],
  },
  {
    id: "creativity",
    title: "Creativity & Divergent Thinking",
    desc: "Prompt-based creativity, analogies, idea generation.",
    exercises: [
      { id: "cr-1", title: "Alternative Uses Test", instructions: "List unusual uses for a common object." },
    ],
  },
  {
    id: "social",
    title: "Interpersonal",
    desc: "Perspective-taking, negotiation simulations, emotional recognition.",
    exercises: [
      { id: "so-1", title: "Scenario Roleplay", instructions: "Choose the most effective communication strategy." },
    ],
  },
];

// ----------------------------
// Utilities: local persistence and progress tracking
// ----------------------------
const STORAGE_KEY = "white-room-progress-v1";

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error(e);
    return {};
  }
}
function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

// ----------------------------
// Small components
// ----------------------------
function Badge({ children }) {
  return <span className="inline-block bg-white/10 px-2 py-1 rounded-full text-sm">{children}</span>;
}

function ModuleCard({ module, onOpen }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-b from-white/5 to-white/2 p-4 rounded-2xl shadow-sm"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{module.title}</h3>
          <p className="text-sm opacity-80 mt-1">{module.desc}</p>
        </div>
        <div className="text-right">
          <Badge>{module.exercises.length} exercises</Badge>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onOpen(module)}
          className="px-3 py-2 rounded-xl bg-white/6 hover:bg-white/10 text-sm"
        >
          Open
        </button>
        <button
          onClick={() => alert('Quick start: '+module.title)}
          className="px-3 py-2 rounded-xl border border-white/6 text-sm"
        >
          Quick Start
        </button>
      </div>
    </motion.div>
  );
}

// ----------------------------
// Main App
// ----------------------------
export default function WhiteRoomApp() {
  const [selectedModule, setSelectedModule] = useState(null);
  const [progress, setProgress] = useState(() => loadProgress());
  const [username, setUsername] = useState(() => localStorage.getItem("wr-username") || "Student");
  const [dailyChallengeComplete, setDailyChallengeComplete] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    localStorage.setItem("wr-username", username);
  }, [username]);

  function markExerciseDone(moduleId, exerciseId, score = 1) {
    const key = `${moduleId}:${exerciseId}`;
    const prev = progress[key] || { attempts: 0, score: 0, last: null };
    const next = { attempts: prev.attempts + 1, score: Math.max(prev.score, score), last: Date.now() };
    const newProgress = { ...progress, [key]: next };
    setProgress(newProgress);
  }

  function resetProgress() {
    if (!confirm("Reset all progress?")) return;
    setProgress({});
  }

  // Prepare chart data from progress
  const chartData = MODULES.map((m) => {
    const moduleScore = m.exercises.reduce((acc, ex) => {
      const p = progress[`${m.id}:${ex.id}`];
      return acc + (p ? p.score : 0);
    }, 0);
    return { name: m.title.split(" ")[0], score: moduleScore };
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white p-6">
      <header className="max-w-6xl mx-auto flex items-center justify-between py-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">White Room</h1>
          <p className="text-sm opacity-80">Cognitive training lab · adaptive modules · measurable growth</p>
        </div>
        <div className="flex items-center gap-4">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-white/5 rounded-md px-3 py-2 text-white text-sm"
            placeholder="Your name"
          />
          <button onClick={resetProgress} className="px-3 py-2 rounded-md border border-white/6 text-sm">Reset</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Modules list */}
        <section className="lg:col-span-2">
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MODULES.map((m) => (
              <ModuleCard key={m.id} module={m} onOpen={(mod) => setSelectedModule(mod)} />
            ))}
          </motion.div>

          {/* Selected module / exercises */}
          <div className="mt-6">
            {selectedModule ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-2xl bg-white/3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">{selectedModule.title}</h2>
                    <p className="text-sm opacity-80">{selectedModule.desc}</p>
                  </div>
                  <div className="text-sm opacity-80">{selectedModule.exercises.length} exercises</div>
                </div>

                <div className="mt-4 grid gap-3">
                  {selectedModule.exercises.map((ex) => (
                    <div key={ex.id} className="bg-white/5 p-3 rounded-xl flex items-start justify-between">
                      <div>
                        <div className="font-medium">{ex.title}</div>
                        <div className="text-xs opacity-80">{ex.instructions}</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            markExerciseDone(selectedModule.id, ex.id, 1);
                            alert(`Completed ${ex.title} — progress saved.`);
                          }}
                          className="px-3 py-2 rounded-xl bg-white/6"
                        >
                          Mark Done
                        </button>
                        <button
                          onClick={() => alert('Open exercise: ' + ex.title)}
                          className="px-3 py-2 rounded-xl border border-white/6"
                        >
                          Start
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="p-6 rounded-2xl bg-white/3 text-center">Select a module to view exercises and start training.</div>
            )}
          </div>
        </section>

        {/* Right column: Analytics, Daily Challenge, Quick Tools */}
        <aside className="space-y-4">
          <div className="p-4 rounded-2xl bg-white/4">
            <h3 className="text-lg font-semibold">User Snapshot</h3>
            <p className="text-sm opacity-80 mt-1">{username} · Adaptive curriculum</p>
            <div className="mt-4">
              <div className="text-xs opacity-80">Daily Challenge</div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setDailyChallengeComplete((s) => !s)}
                  className={`px-3 py-2 rounded-xl ${dailyChallengeComplete ? "bg-green-600" : "bg-white/6"}`}
                >
                  {dailyChallengeComplete ? "Completed ✅" : "Start Challenge"}
                </button>
                <button onClick={() => alert('Random challenge: Explain a complex idea to a child in 3 steps.')} className="px-3 py-2 rounded-xl border border-white/6">Hint</button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/4">
            <h3 className="text-lg font-semibold">Progress Analytics</h3>
            <div style={{ height: 180 }} className="mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs opacity-80 mt-2">Track module completion and top-up weak areas using targeted exercises.</div>
          </div>

          <div className="p-4 rounded-2xl bg-white/4 space-y-2">
            <h3 className="text-lg font-semibold">Quick Tools</h3>
            <div className="grid gap-2">
              <button onClick={() => alert('Launching Adaptive Flashcards')} className="px-3 py-2 rounded-xl bg-white/6">Flashcards (SRS)</button>
              <button onClick={() => alert('Launching N-Back demo')} className="px-3 py-2 rounded-xl border border-white/6">N-Back</button>
              <button onClick={() => alert('Launching Logic Puzzle Pack')} className="px-3 py-2 rounded-xl border border-white/6">Puzzles</button>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/6 text-xs">
            <strong>Design principles</strong>
            <ul className="mt-2 list-disc ml-4 opacity-80">
              <li>Adaptive difficulty — exercises scale to user ability.</li>
              <li>Spaced repetition — for durable long-term memory.</li>
              <li>Multiple intelligences — train diverse cognitive domains.</li>
              <li>Privacy by default — data stored locally (optional export).</li>
            </ul>
          </div>
        </aside>
      </main>

      <footer className="max-w-6xl mx-auto text-center text-xs opacity-70 mt-8 py-8">
        Built with curiosity — this is a starter app. Expand modules by adding exercise engines, SRS backends, or multiplayer simulations.
      </footer>
    </div>
  );
}
