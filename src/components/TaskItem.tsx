import React, { useState } from "react";
import { 
  Calendar, Clock, CheckCircle2, Circle, AlertTriangle, 
  HelpCircle, ChevronDown, ChevronUp, Sparkles, AlertOctagon 
} from "lucide-react";
import { Task } from "../types";

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onPostpone: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onGenerateSubtasks: (taskId: string) => void;
  isLoadingAI: boolean;
  id?: string;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onPostpone,
  onToggleSubtask,
  onGenerateSubtasks,
  isLoadingAI,
  id
}) => {
  const [expanded, setExpanded] = useState(false);

  // Time remaining calculation
  const getRemainingTimeText = (deadlineStr: string) => {
    const remainingMs = new Date(deadlineStr).getTime() - Date.now();
    if (remainingMs <= 0) return { text: "Overdue", class: "text-rose-500 font-bold" };
    
    const remainingHours = remainingMs / (1000 * 60 * 60);
    if (remainingHours < 24) {
      return { 
        text: `${Math.round(remainingHours)} hours remaining`, 
        class: "text-rose-500 font-black animate-pulse flex items-center gap-1" 
      };
    }
    return { 
      text: `${Math.round(remainingHours / 24)} days remaining`, 
      class: "text-slate-400 font-medium" 
    };
  };

  const remaining = getRemainingTimeText(task.deadline);
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const progressPercent = task.subtasks.length > 0 
    ? Math.round((completedSubtasks / task.subtasks.length) * 100) 
    : 0;

  return (
    <div
      id={id}
      className={`rounded-2xl border bg-slate-900 transition-all duration-300 ${
        task.completed 
          ? "border-slate-800/60 opacity-60" 
          : task.postponedCount >= 3 
          ? "border-rose-500/50 shadow-lg shadow-rose-950/10"
          : "border-slate-800 hover:border-slate-700 hover:shadow-lg"
      }`}
    >
      <div className="p-5 flex items-start gap-4">
        {/* Toggle Complete Checkbox */}
        <button
          onClick={() => onToggleComplete(task.id)}
          className="mt-1.5 focus:outline-none text-slate-500 hover:text-emerald-500 transition-colors"
        >
          {task.completed ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-500 fill-emerald-500/10" />
          ) : (
            <Circle className="w-6 h-6 text-slate-700 hover:scale-105 transition-transform" />
          )}
        </button>

        {/* Task Details */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {/* Category Tag */}
            <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${
              task.category === "Study" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
              task.category === "Work" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
              "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            }`}>
              {task.category}
            </span>

            {/* Priority Score Tag */}
            <span className={`text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full ${
              task.priorityScore >= 7.5 ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
              task.priorityScore >= 4.5 ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
              "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            }`}>
              Score {task.priorityScore}
            </span>

            {/* Procrastination Warning Badge */}
            {task.postponedCount >= 3 && !task.completed && (
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 animate-pulse">
                <AlertOctagon className="w-3 h-3" /> Delayed {task.postponedCount}x! Procrastination Risk
              </span>
            )}
            {task.postponedCount > 0 && task.postponedCount < 3 && !task.completed && (
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Postponed {task.postponedCount}x
              </span>
            )}
          </div>

          <h4 className={`text-base font-semibold text-white tracking-tight leading-snug break-words ${
            task.completed ? "line-through text-slate-500" : ""
          }`}>
            {task.title}
          </h4>

          {/* Time & Info Metrics Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {new Date(task.deadline).toLocaleString(undefined, { 
                month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" 
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {task.estimatedDuration} hrs duration
            </span>
            <span className={remaining.class}>
              {remaining.text}
            </span>
          </div>

          {/* Subtask completion bar (if subtasks exist) */}
          {task.subtasks.length > 0 && (
            <div className="mt-4 bg-slate-950/60 border border-slate-800/50 rounded-xl p-3">
              <div className="flex justify-between items-center mb-1 text-[11px] font-medium text-slate-400">
                <span>Micro-Steps Progress</span>
                <span className="font-mono text-emerald-400 font-bold">{completedSubtasks}/{task.subtasks.length} ({progressPercent}%)</span>
              </div>
              <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Controls Side */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {!task.completed && (
            <button
              onClick={() => onPostpone(task.id)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-amber-400 hover:border-amber-500/30 transition-all"
            >
              Postpone
            </button>
          )}

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-white transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Subtask Panel */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-slate-850/50 bg-slate-950/20 pt-4 rounded-b-2xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              AI-Coached Micro Subtasks
            </span>
            {task.subtasks.length === 0 && (
              <button
                onClick={() => onGenerateSubtasks(task.id)}
                disabled={isLoadingAI}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 disabled:text-slate-600 transition-colors flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/20"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isLoadingAI ? "Creating Steps..." : "AI Break Down"}
              </button>
            )}
          </div>

          {task.subtasks.length > 0 ? (
            <div className="space-y-2.5">
              {task.subtasks.map((sub) => (
                <div 
                  key={sub.id}
                  onClick={() => onToggleSubtask(task.id, sub.id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950 border border-slate-850 hover:border-slate-800 cursor-pointer transition-all"
                >
                  <button className="focus:outline-none">
                    {sub.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/10" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-700" />
                    )}
                  </button>
                  <span className={`text-xs text-slate-300 ${sub.completed ? "line-through text-slate-500" : ""}`}>
                    {sub.title}
                  </span>
                </div>
              ))}
              <p className="text-[10px] text-slate-500 italic mt-2">
                Tip: Complete these micro-steps (under 20 minutes each) to bypass the friction of starting!
              </p>
            </div>
          ) : (
            <div className="text-center py-4 bg-slate-950 border border-slate-850 rounded-xl">
              <p className="text-xs text-slate-500">No micro subtasks configured for this task.</p>
              <button
                onClick={() => onGenerateSubtasks(task.id)}
                disabled={isLoadingAI}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors mt-2"
              >
                Let AI divide this task to bypass procrastination
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
