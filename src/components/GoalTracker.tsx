import React from "react";
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid 
} from "recharts";
import { GoalStats } from "../types";
import { BarChart, Flame, CheckCircle2, Award } from "lucide-react";

interface GoalTrackerProps {
  stats: GoalStats;
  id?: string;
}

export const GoalTracker: React.FC<GoalTrackerProps> = ({ stats, id }) => {
  // Custom tooltip for chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl shadow-xl">
          <p className="text-xs font-bold text-slate-300 mb-1.5">{label}</p>
          <div className="space-y-1">
            <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Completed: {payload[0].value} tasks
            </p>
            <p className="text-[11px] text-indigo-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              Focus Hours: {payload[1].value} hrs
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id={id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-5">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <BarChart className="w-5 h-5 text-emerald-400" />
            Performance & Consistency Analytics
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            7-day productivity telemetry tracking focus hours and completed deliverables
          </p>
        </div>

        <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 px-3 py-1.5 rounded-xl font-bold text-xs">
          <Award className="w-3.5 h-3.5" />
          Streak Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Detail Cards */}
        <div className="lg:col-span-1 flex flex-col justify-between gap-4">
          {/* Consistency card */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Weekly consistency</span>
              <h4 className="text-xl font-black text-white leading-tight mt-0.5">{stats.weeklyConsistency}%</h4>
            </div>
          </div>

          {/* Daily Goal card */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Current Streak</span>
              <h4 className="text-xl font-black text-white leading-tight mt-0.5">{stats.productivityStreak} Days</h4>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-850/60 text-xs text-slate-400 leading-relaxed italic">
            "Your peak concentration window occurs between 9:00 AM and 12:00 PM. Schedule high-difficulty work during this block to sustain your streak!"
          </div>
        </div>

        {/* Right Side: Area Chart */}
        <div className="lg:col-span-3 h-[200px] w-full bg-slate-950/40 border border-slate-850 rounded-2xl p-4 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={stats.completionHistory}
              margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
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
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stroke="#10b981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorCompleted)" 
              />
              <Area 
                type="monotone" 
                dataKey="focusHours" 
                stroke="#6366f1" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorFocus)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
