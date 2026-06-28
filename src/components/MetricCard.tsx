import React from "react";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  colorClass: string;
  id?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  colorClass,
  id
}) => {
  return (
    <div
      id={id}
      className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6 transition-all duration-300 hover:border-slate-700 hover:shadow-xl hover:-translate-y-1 group"
    >
      {/* Background soft glow */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 blur-xl transition-all duration-300 group-hover:scale-125 ${colorClass}`} />

      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-slate-400 tracking-wider uppercase">
            {title}
          </span>
          <h3 className="text-3xl font-bold text-white mt-2 tracking-tight">
            {value}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {subtitle}
          </p>
        </div>

        <div className={`p-3 rounded-xl bg-slate-800 border border-slate-700/50 text-white transition-all duration-300 group-hover:bg-slate-700/40 group-hover:scale-110`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
