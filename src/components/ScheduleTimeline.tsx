import React from "react";
import { Clock, Calendar, Sparkles, RefreshCw, Layers } from "lucide-react";
import { ScheduleItem } from "../types";

interface ScheduleTimelineProps {
  schedule: ScheduleItem[];
  onRegenerate: () => void;
  onSyncGoogleCalendar: () => void;
  isLoading: boolean;
  isSyncing: boolean;
  id?: string;
}

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  schedule,
  onRegenerate,
  onSyncGoogleCalendar,
  isLoading,
  isSyncing,
  id
}) => {
  return (
    <div
      id={id}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            AI Smart Daily Planner
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Structured daily outline balanced with essential breaks & focus peaks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onSyncGoogleCalendar}
            disabled={isSyncing}
            className="text-xs font-bold bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-3 py-2 rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            {isSyncing ? "Syncing..." : "Sync Google Calendar"}
          </button>
          
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl transition-all shadow-lg shadow-indigo-600/15 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isLoading ? "Recalculating..." : "Optimize Schedule"}
          </button>
        </div>
      </div>

      {schedule.length === 0 ? (
        <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
          <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-300">No active daily plan generated</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            Please add tasks first, then click "Optimize Schedule" to let the AI build a healthy structured agenda for your day.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-slate-800 space-y-6">
          {schedule.map((item) => {
            const isTask = item.type === "task";
            const isBreak = item.type === "break";
            const isFocus = item.type === "focus_hour";
            const isBuffer = item.type === "buffer";

            return (
              <div key={item.id} className="relative group">
                {/* Visual Connector Dot */}
                <div className={`absolute -left-[33px] top-1.5 w-4.5 h-4.5 rounded-full border-4 border-slate-900 transition-transform group-hover:scale-110 ${
                  isFocus ? "bg-indigo-500 ring-2 ring-indigo-500/20" :
                  isBreak ? "bg-amber-500 ring-2 ring-amber-500/20" :
                  isBuffer ? "bg-slate-600" :
                  "bg-emerald-500 ring-2 ring-emerald-500/20"
                }`} />

                {/* Content Card */}
                <div className={`p-4 rounded-xl border transition-all ${
                  isFocus ? "bg-indigo-500/5 border-indigo-500/10 hover:border-indigo-500/30" :
                  isBreak ? "bg-amber-500/5 border-amber-500/10 hover:border-amber-500/30" :
                  isBuffer ? "bg-slate-950/40 border-slate-850 hover:border-slate-800" :
                  "bg-slate-950/60 border-slate-850 hover:border-slate-800"
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {item.timeSlot}
                    </span>

                    <span className={`text-[9px] uppercase tracking-wider font-black px-2 py-0.5 rounded ${
                      isFocus ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                      isBreak ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      isBuffer ? "bg-slate-800 text-slate-400 border border-slate-700" :
                      "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      {item.type.replace("_", " ")}
                    </span>
                  </div>

                  <h4 className={`text-sm font-semibold mt-1.5 ${
                    isFocus ? "text-indigo-300" :
                    isBreak ? "text-amber-300" :
                    "text-white"
                  }`}>
                    {item.activity}
                  </h4>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
