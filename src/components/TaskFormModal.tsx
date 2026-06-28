import React, { useState, useEffect } from "react";
import { X, Calculator, Plus, AlertCircle } from "lucide-react";
import { Task, CategoryType, PriorityLevel } from "../types";

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, "id" | "completed" | "postponedCount" | "subtasks">) => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  onClose,
  onAddTask
}) => {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [duration, setDuration] = useState(1);
  const [category, setCategory] = useState<CategoryType>("Study");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  
  // Urgency, Importance, Difficulty on 1-10 scales
  const [urgency, setUrgency] = useState(5);
  const [importance, setImportance] = useState(5);
  const [difficulty, setDifficulty] = useState(5);
  const [score, setScore] = useState(5.0);

  // Recalculate score live based on the formula:
  // Priority Score = (Urgency * 0.4) + (Importance * 0.35) + (Difficulty * 0.25)
  useEffect(() => {
    const calculated = (urgency * 0.4) + (importance * 0.35) + (difficulty * 0.25);
    setScore(Number(calculated.toFixed(2)));

    // Auto-adjust priority label based on computed score
    if (calculated >= 7.5) {
      setPriority("High");
    } else if (calculated >= 4.5) {
      setPriority("Medium");
    } else {
      setPriority("Low");
    }
  }, [urgency, importance, difficulty]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Use current time plus 24 hours as fallback deadline if empty
    const finalDeadline = deadline || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

    onAddTask({
      title,
      deadline: new Date(finalDeadline).toISOString(),
      estimatedDuration: Number(duration),
      priority,
      category,
      urgency,
      importance,
      difficulty,
      priorityScore: score
    });

    // Reset fields
    setTitle("");
    setDeadline("");
    setDuration(1);
    setCategory("Study");
    setUrgency(5);
    setImportance(5);
    setDifficulty(5);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div 
        id="task-form-modal"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-scale-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/40">
          <div className="flex items-center space-x-2">
            <Plus className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">Secure New Deadline</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
              Task Title / Deliverable
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Finish DSA Shortest Path Algorithm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all"
              >
                <option value="Study">📚 Study / Research</option>
                <option value="Work">💼 Work / Project</option>
                <option value="Personal">🏡 Personal / Admin</option>
              </select>
            </div>

            {/* Estimated Duration */}
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                Estimated Duration (Hours)
              </label>
              <input
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                required
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
              Target Deadline
            </label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          {/* AI Metrics Sliders */}
          <div className="bg-slate-950/50 rounded-2xl border border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Calculator className="w-3.5 h-3.5" /> AI Priority Weights
              </span>
              <span className="text-xs text-slate-500">Scale 1 (Low) to 10 (Critical)</span>
            </div>

            {/* Urgency */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Urgency (Weight 40%)</span>
                <span className="text-emerald-400 font-bold">{urgency}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={urgency}
                onChange={(e) => setUrgency(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Importance */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Importance (Weight 35%)</span>
                <span className="text-emerald-400 font-bold">{importance}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={importance}
                onChange={(e) => setImportance(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Difficulty */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Difficulty (Weight 25%)</span>
                <span className="text-emerald-400 font-bold">{difficulty}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty}
                onChange={(e) => setDifficulty(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* LIVE SCORE DISPLAY */}
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-3 mt-3">
              <div>
                <span className="text-xs text-slate-400 block">Computed Priority Score</span>
                <span className="text-xs text-slate-500 font-mono">
                  ({urgency} × 0.4) + ({importance} × 0.35) + ({difficulty} × 0.25)
                </span>
              </div>
              <div className="text-right">
                <span className={`text-2xl font-black font-mono px-3 py-1 rounded-lg ${
                  score >= 7.5 ? "text-rose-500 bg-rose-500/10 border border-rose-500/20" :
                  score >= 4.5 ? "text-amber-500 bg-amber-500/10 border border-amber-500/20" :
                  "text-emerald-500 bg-emerald-500/10 border border-emerald-500/20"
                }`}>
                  {score.toFixed(2)}
                </span>
                <span className="block text-[10px] uppercase font-bold tracking-wider mt-1.5 text-slate-400">
                  Auto Priority: <span className={
                    priority === "High" ? "text-rose-400" :
                    priority === "Medium" ? "text-amber-400" :
                    "text-emerald-400"
                  }>{priority}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium py-3 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-1.5"
            >
              Add Deadline Guardian
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
