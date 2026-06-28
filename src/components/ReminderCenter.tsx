import React from "react";
import { Bell, AlertOctagon, AlertTriangle, Info, Check, Trash2 } from "lucide-react";
import { Reminder } from "../types";

interface ReminderCenterProps {
  reminders: Reminder[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
  id?: string;
}

export const ReminderCenter: React.FC<ReminderCenterProps> = ({
  reminders,
  onMarkAsRead,
  onClearAll,
  id
}) => {
  const unreadCount = reminders.filter(r => !r.isRead).length;

  return (
    <div
      id={id}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-amber-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-slate-900 animate-ping" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Dynamic Reminder Center</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Context-aware urgency levels calculated relative to deadlines
            </p>
          </div>
        </div>

        {reminders.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-[11px] font-bold text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        )}
      </div>

      {reminders.length === 0 ? (
        <div className="text-center py-8">
          <Info className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-xs text-slate-500">Your deadline guardian has no alerts currently.</p>
          <p className="text-[10px] text-slate-600 mt-1">Excellent! You're fully on track with scheduled tasks.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
          {reminders.map((rem) => {
            const isEmergency = rem.type === "emergency";
            const isHigh = rem.type === "high";
            const isMedium = rem.type === "medium";

            return (
              <div
                key={rem.id}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                  rem.isRead ? "bg-slate-950/20 border-slate-850 opacity-60" :
                  isEmergency ? "bg-rose-500/5 border-rose-500/20 hover:border-rose-500/30" :
                  isHigh ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/30" :
                  "bg-slate-950/60 border-slate-850 hover:border-slate-800"
                }`}
              >
                {/* Visual Icon indicator */}
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                  isEmergency ? "bg-rose-500/10 text-rose-400" :
                  isHigh ? "bg-amber-500/10 text-amber-400" :
                  "bg-indigo-500/10 text-indigo-400"
                }`}>
                  {isEmergency ? <AlertOctagon className="w-4 h-4" /> :
                   isHigh ? <AlertTriangle className="w-4 h-4" /> :
                   <Info className="w-4 h-4" />}
                </div>

                {/* Text Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`text-[9px] uppercase tracking-wider font-extrabold ${
                      isEmergency ? "text-rose-400" :
                      isHigh ? "text-amber-400" :
                      "text-indigo-400"
                    }`}>
                      {rem.type} Risk
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(rem.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    {rem.message}
                  </p>
                </div>

                {/* Quick Checkmark to acknowledge */}
                {!rem.isRead && (
                  <button
                    onClick={() => onMarkAsRead(rem.id)}
                    className="p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-emerald-400 transition-colors shrink-0"
                    title="Mark as read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
