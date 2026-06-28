import React from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from "recharts";
import { Award, Flame, TrendingUp, CheckCircle, Clock, Download } from "lucide-react";
import { GoalStats } from "../types";

interface DashboardChartsProps {
  stats: GoalStats;
  id?: string;
  onOpenExportReport?: () => void;
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  stats,
  id,
  onOpenExportReport
}) => {
  return (
    <div
      id={id}
      className="bg-theme-bg-secondary border border-theme-border rounded-2xl p-6 transition-colors duration-300"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-theme-border pb-5 mb-5">
        <div>
          <h3 className="text-base font-semibold text-theme-text-primary tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Performance & Consistency Analytics
          </h3>
          <p className="text-xs text-theme-text-muted mt-0.5">
            Your real-time focus metric records and target completion histories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onOpenExportReport && (
            <button
              onClick={onOpenExportReport}
              className="text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-400 hover:text-indigo-350 px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              Download Report
            </button>
          )}

          <div className="flex items-center gap-2 bg-theme-bg-tertiary border border-theme-border px-3 py-1.5 rounded-xl">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-bold text-theme-text-primary">
              Streak: <span className="text-orange-400 font-black">{stats.productivityStreak} Days</span> 🔥
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Performance Metrics */}
        <div className="space-y-4">
          {/* Daily Completion Progress */}
          <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Completion Ratio</span>
              <h4 className="text-xl font-bold text-white font-mono mt-0.5">{stats.completionRate}%</h4>
              <p className="text-[10px] text-slate-400 mt-1">Target consistency goal: &gt; 80%</p>
            </div>
          </div>

          {/* Daily Focus Hours */}
          <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Focus Duration</span>
              <h4 className="text-xl font-bold text-white font-mono mt-0.5">{stats.dailyFocusHours} hrs / day</h4>
              <p className="text-[10px] text-slate-400 mt-1">Keep 4 hours of pure deep work.</p>
            </div>
          </div>

          {/* Consistency */}
          <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Weekly Consistency</span>
              <h4 className="text-xl font-bold text-white font-mono mt-0.5">{stats.weeklyConsistency}%</h4>
              <p className="text-[10px] text-slate-400 mt-1">Excellent productivity pacing!</p>
            </div>
          </div>
        </div>

        {/* Right Side: Recharts area plot of focus hours and task completion */}
        <div className="lg:col-span-2 h-[220px] bg-slate-950/50 rounded-xl border border-slate-850 p-4">
          <span className="text-xs font-semibold text-slate-400 block mb-3 uppercase tracking-wider">
            Daily Focus and Completion History
          </span>
          <div className="w-full h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.completionHistory}
                margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: "#fff"
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="focusHours" 
                  stroke="#6366f1" 
                  fillOpacity={1} 
                  fill="url(#colorHours)" 
                  name="Focus Hours"
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  name="Tasks Completed"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
