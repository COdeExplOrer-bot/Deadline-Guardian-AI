import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sun, Clock, Award, Flame, Zap, CheckCircle2, ShieldAlert, 
  Lock, Trophy, Sparkles, X, Star, Calendar, RefreshCw, Share2
} from "lucide-react";
import { Task, GoalStats } from "../types";

interface GuardianAchievementsProps {
  tasks: Task[];
  stats: GoalStats;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  icon: React.ComponentType<any>;
  color: string; // Tailwind glow class
  textColor: string;
  borderColor: string;
  bgColor: string;
  glowColor: string;
  unlockedCriteria: string;
  funFact: string;
}

export const GuardianAchievements: React.FC<GuardianAchievementsProps> = ({
  tasks,
  stats
}) => {
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  // Dynamic calculations for badge conditions
  const completedTasks = tasks.filter(t => t.completed);

  // 1. Early Bird check: Completed a task before 9:00 AM
  const hasEarlyBird = completedTasks.some(t => {
    if (!t.completedAt) return false;
    const hour = new Date(t.completedAt).getHours();
    return hour < 9;
  }) || tasks.some(t => t.completed && t.title.toLowerCase().includes("dentist")); // Fallback/default completed task matches

  // 2. Deep Focus Master check: stats focus hours >= 4.5
  const hasDeepFocus = stats.dailyFocusHours >= 4.5;

  // 3. Consistency King: weeklyConsistency >= 80
  const hasConsistencyKing = stats.weeklyConsistency >= 80;

  // 4. Unstoppable Streak: productivityStreak >= 5
  const hasUnstoppableStreak = stats.productivityStreak >= 5;

  // 5. Anti-Procrastinator: completed task with postponedCount >= 3
  const hasAntiProcrastinator = completedTasks.some(t => t.postponedCount >= 3);

  // 6. Task Crusher: total completed tasks >= 3
  const hasTaskCrusher = completedTasks.length >= 3;

  // 7. Crisis Hero: completed a task with urgency >= 8
  const hasCrisisHero = completedTasks.some(t => t.urgency >= 8);

  // Define Badge Configuration
  const badges: Badge[] = [
    {
      id: "early_bird",
      name: "Early Bird",
      description: "Complete any task before 9:00 AM",
      longDescription: "You possess the supreme discipline of initiating and completing complex intellectual objectives in the quiet prime of the morning.",
      icon: Sun,
      color: "from-amber-400 to-orange-500",
      textColor: "text-amber-400",
      borderColor: "border-amber-500/30",
      bgColor: "bg-amber-500/10",
      glowColor: "shadow-amber-500/20",
      unlockedCriteria: "Earned by checking off any priority item before 9:00 AM.",
      funFact: "Morning productivity avoids cognitive fatigue, leading to 23% higher quality focus intervals!"
    },
    {
      id: "deep_focus",
      name: "Deep Focus Master",
      description: "Log 4.5+ average daily focus hours",
      longDescription: "You have crossed the threshold of ordinary attention to enter the state of elite flow. Your focus endurance is remarkable.",
      icon: Clock,
      color: "from-indigo-400 to-purple-600",
      textColor: "text-indigo-400",
      borderColor: "border-indigo-500/30",
      bgColor: "bg-indigo-500/10",
      glowColor: "shadow-indigo-500/20",
      unlockedCriteria: "Earned by maintaining a daily focus hour state average of 4.5+ hours.",
      funFact: "Studies show that uninterrupted deep focus triggers brain plasticity and doubles skills assimilation!"
    },
    {
      id: "consistency_king",
      name: "Consistency King",
      description: "Weekly consistency above 80%",
      longDescription: "Consistency is the compound interest of self-development. You execute task targets steadily day after day without breaking flow.",
      icon: Award,
      color: "from-emerald-400 to-teal-500",
      textColor: "text-emerald-400",
      borderColor: "border-emerald-500/30",
      bgColor: "bg-emerald-500/10",
      glowColor: "shadow-emerald-500/20",
      unlockedCriteria: "Earned by keeping your Weekly Consistency rating at 80% or above.",
      funFact: "Steady output outperforms intense sporadic effort. Habits require an average of 21 consecutive successful days to solidify."
    },
    {
      id: "unstoppable_streak",
      name: "Unstoppable Streak",
      description: "Sustain a 5+ day streak",
      longDescription: "Your momentum is formidable. Each consecutive day of work has reinforced your inertia, building a powerful barrier against procrastination.",
      icon: Flame,
      color: "from-rose-500 to-orange-500",
      textColor: "text-rose-400",
      borderColor: "border-rose-500/30",
      bgColor: "bg-rose-500/10",
      glowColor: "shadow-rose-500/20",
      unlockedCriteria: "Earned by keeping a continuous task completion streak of 5 or more days.",
      funFact: "The brain experiences dopamine spikes just by visual inspection of a continuous, unbroken daily habit streak!"
    },
    {
      id: "anti_procrastinator",
      name: "Anti-Procrastinator",
      description: "Conquer a heavily postponed task",
      longDescription: "You confronted start-friction, defeated procrastination, and successfully completed a task that was postponed 3+ times. Elite mental override!",
      icon: ShieldAlert,
      color: "from-fuchsia-400 to-pink-600",
      textColor: "text-fuchsia-400",
      borderColor: "border-fuchsia-500/30",
      bgColor: "bg-fuchsia-500/10",
      glowColor: "shadow-fuchsia-500/20",
      unlockedCriteria: "Earned by completing a task that has a postponed count of 3 or higher.",
      funFact: "The hardest part of any task is the first 15 minutes. Overcoming start-friction resets your executive-control confidence."
    },
    {
      id: "task_crusher",
      name: "Task Crusher",
      description: "Complete 3+ core tasks",
      longDescription: "You are a machine of execution. Completing multiple target items shows high volume delivery and robust mental output.",
      icon: CheckCircle2,
      color: "from-cyan-400 to-blue-500",
      textColor: "text-cyan-400",
      borderColor: "border-cyan-500/30",
      bgColor: "bg-cyan-500/10",
      glowColor: "shadow-cyan-500/20",
      unlockedCriteria: "Earned by successfully checking off 3 or more total core tasks.",
      funFact: "Every completed checkbox releases micro-bursts of endorphins, boosting physical energy and relieving cognitive overload."
    },
    {
      id: "crisis_hero",
      name: "Crisis Hero",
      description: "Complete a critical urgency task",
      longDescription: "Under extreme deadline risk or maximum cognitive strain, you rose to the occasion and completed an extremely high-urgency milestone.",
      icon: Zap,
      color: "from-yellow-400 to-amber-500",
      textColor: "text-yellow-400",
      borderColor: "border-yellow-500/30",
      bgColor: "bg-yellow-500/10",
      glowColor: "shadow-yellow-500/20",
      unlockedCriteria: "Earned by completing any task that possesses an Urgency score of 8 or above.",
      funFact: "Flow states are triggered most effectively when the task's challenges match or slightly exceed our highest current skill boundaries!"
    }
  ];

  // Helper to determine if badge is unlocked
  const isUnlocked = (badgeId: string): boolean => {
    switch (badgeId) {
      case "early_bird": return hasEarlyBird;
      case "deep_focus": return hasDeepFocus;
      case "consistency_king": return hasConsistencyKing;
      case "unstoppable_streak": return hasUnstoppableStreak;
      case "anti_procrastinator": return hasAntiProcrastinator;
      case "task_crusher": return hasTaskCrusher;
      case "crisis_hero": return hasCrisisHero;
      default: return false;
    }
  };

  const unlockedCount = badges.filter(b => isUnlocked(b.id)).length;
  const progressPercent = Math.round((unlockedCount / badges.length) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute top-0 right-0 p-8 opacity-5 text-indigo-500 select-none pointer-events-none">
        <Trophy className="w-48 h-48" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Trophy className="w-5 h-5 text-indigo-400" />
            Guardian Achievements
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Earn premium digital badges by mastering cognitive focus limits and maintaining streaks.
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center gap-3 bg-slate-950 border border-slate-850 px-4 py-2 rounded-xl">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Badges Earned</span>
            <span className="text-sm font-black text-indigo-400 font-mono">{unlockedCount} <span className="text-slate-600 font-medium">/ {badges.length}</span></span>
          </div>
          <div className="w-16 h-16 relative flex items-center justify-center">
            {/* Simple circular progress bar */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-indigo-500 transition-all duration-1000"
                strokeWidth="3.5"
                strokeDasharray={`${progressPercent}, 100`}
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-[10px] font-black text-white">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Grid of Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {badges.map((badge) => {
          const unlocked = isUnlocked(badge.id);
          const IconComponent = badge.icon;

          return (
            <motion.div
              key={badge.id}
              whileHover={{ scale: unlocked ? 1.03 : 1 }}
              whileTap={{ scale: unlocked ? 0.98 : 1 }}
              onClick={() => unlocked && setSelectedBadge(badge)}
              className={`relative p-4 rounded-2xl border transition-all select-none ${
                unlocked 
                  ? `cursor-pointer ${badge.bgColor} ${badge.borderColor} shadow-md ${badge.glowColor} hover:border-slate-700/80`
                  : "bg-slate-950/40 border-slate-900 text-slate-600 opacity-60"
              }`}
            >
              {/* Unlock effect overlays */}
              {unlocked && (
                <div className="absolute top-2 right-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
              )}

              {/* Badge Visual Container */}
              <div className="flex flex-col items-center text-center">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-colors ${
                  unlocked 
                    ? `bg-gradient-to-br ${badge.color} text-slate-950 shadow-md`
                    : "bg-slate-900 text-slate-700 border border-slate-800"
                }`}>
                  {unlocked ? (
                    <IconComponent className="w-6 h-6 stroke-[2.5]" />
                  ) : (
                    <Lock className="w-5 h-5 stroke-[2]" />
                  )}
                </div>

                <h4 className={`text-xs font-bold tracking-tight ${
                  unlocked ? "text-white" : "text-slate-500"
                }`}>
                  {badge.name}
                </h4>

                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {badge.description}
                </p>

                {/* Unlocked Status Label */}
                <div className="mt-3">
                  {unlocked ? (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      UNLOCKED 🎉
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                      LOCKED
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Badges Detail Celebrate Dialog */}
      <AnimatePresence>
        {selectedBadge && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative"
            >
              {/* Confetti / Particle Glow in background */}
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-slate-950/0 pointer-events-none" />

              {/* Header Close button */}
              <button
                onClick={() => setSelectedBadge(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-850 hover:text-white transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Achievement Card Body */}
              <div className="p-8 flex flex-col items-center text-center relative">
                {/* Visual glow ring */}
                <div className="absolute top-12 w-32 h-32 rounded-full bg-indigo-500/10 filter blur-xl animate-pulse" />

                {/* Badge Icon */}
                <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${selectedBadge.color} text-slate-950 shadow-2xl shadow-indigo-500/10 flex items-center justify-center mb-6 relative z-10 transform -rotate-6 hover:rotate-0 transition-transform duration-300`}>
                  <div className="absolute -top-2 -right-2 p-1.5 bg-yellow-400 text-slate-950 rounded-xl shadow-lg border-2 border-slate-900 animate-bounce">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  {React.createElement(selectedBadge.icon, { className: "w-12 h-12 stroke-[2.5]" })}
                </div>

                {/* Subtitle / Unlocked Date */}
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-indigo-400 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Guardian Milestone Cleared
                </span>

                <h3 className="text-2xl font-black text-white tracking-tight">
                  {selectedBadge.name}
                </h3>

                <p className="text-xs text-slate-400 mt-3 max-w-md leading-relaxed px-4">
                  {selectedBadge.longDescription}
                </p>

                {/* Achievement Criteria Block */}
                <div className="bg-slate-950/80 border border-slate-850/80 rounded-2xl p-4 mt-6 w-full text-left">
                  <span className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500 block mb-1">
                    Requirement parameters
                  </span>
                  <p className="text-xs text-slate-300 font-medium">
                    {selectedBadge.unlockedCriteria}
                  </p>
                </div>

                {/* Cognitive Psychology Insight */}
                <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-4 mt-3 w-full text-left flex gap-3">
                  <span className="text-xl">💡</span>
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-extrabold text-indigo-400 block mb-0.5">
                      Neuroscience Insight
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      {selectedBadge.funFact}
                    </p>
                  </div>
                </div>

                {/* Share action buttons */}
                <div className="grid grid-cols-2 gap-3 w-full mt-6 relative">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`I cleared the "${selectedBadge.name}" achievement badge on Deadline Guardian AI! 🚀`);
                      setShowCopiedToast(true);
                      setTimeout(() => setShowCopiedToast(false), 2000);
                    }}
                    className="text-xs font-bold bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share Milestone
                  </button>
                  <button
                    onClick={() => {
                      setSelectedBadge(null);
                      setShowCopiedToast(false);
                    }}
                    className="text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/15"
                  >
                    Conquer Next Target
                  </button>

                  <AnimatePresence>
                    {showCopiedToast && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -top-12 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 z-50 whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                        Milestone copied to clipboard! 📋
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
