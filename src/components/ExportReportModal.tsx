import React, { useState, useEffect, useRef } from "react";
import { 
  X, Download, FileText, Image as ImageIcon, Sparkles, Check, 
  Settings, Eye, Calendar, Award, Flame, CheckCircle, Clock, AlertOctagon, HelpCircle
} from "lucide-react";
import { jsPDF } from "jspdf";
import { GoalStats, Task, ChatMessage } from "../types";

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GoalStats;
  tasks: Task[];
  chatMessages: ChatMessage[];
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  stats,
  tasks,
  chatMessages
}) => {
  const [reportTitle, setReportTitle] = useState("Weekly Productivity Summary");
  const [reportTheme, setReportTheme] = useState<"dark" | "light">("dark");
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [allHighlights, setAllHighlights] = useState<string[]>([]);
  const [customHighlight, setCustomHighlight] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate dynamic AI highlights on mount/update based on real data & chat messages
  useEffect(() => {
    if (!isOpen) return;

    const highlights: string[] = [];

    // 1. Core performance highlights
    if (stats.completionRate >= 80) {
      highlights.push(`Conquered a premium completion rate of ${stats.completionRate}%, exceeding the 80% baseline for peak consistency.`);
    } else if (stats.completionRate >= 50) {
      highlights.push(`Maintained a solid ${stats.completionRate}% task completion rate. Maintain rhythm to breach the high productivity tier.`);
    } else {
      highlights.push(`Completion rate currently at ${stats.completionRate}%. Try splitting complex tasks into 15-minute intervals to lower start-friction.`);
    }

    // 2. Focus hour highlights
    if (stats.dailyFocusHours >= 4.5) {
      highlights.push(`Logged an outstanding daily average of ${stats.dailyFocusHours} hours of deep structured focus, perfect for complex task resolution.`);
    } else {
      highlights.push(`Averaged ${stats.dailyFocusHours} hours of focus per day. Scheduling fixed, uninterrupted blocks is recommended to build deep-work habituation.`);
    }

    // 3. Streak highlights
    if (stats.productivityStreak >= 5) {
      highlights.push(`Forged a formidable ${stats.productivityStreak}-day productivity streak! Your inertia is outstanding.`);
    } else if (stats.productivityStreak > 0) {
      highlights.push(`Sustaining a ${stats.productivityStreak}-day high productivity streak. Daily consistency is compounding your gains.`);
    }

    // 4. Procrastination check
    const heavyPostponed = tasks.filter(t => t.postponedCount >= 3);
    if (heavyPostponed.length > 0) {
      highlights.push(`Alert: "${heavyPostponed[0].title.substring(0, 30)}..." was postponed ${heavyPostponed[0].postponedCount} times. Guard against chronic delays by scheduling immediate subtasks.`);
    } else {
      highlights.push("Excellent task velocity: Zero high-risk postponed items detected this cycle.");
    }

    // 5. Pull any coaching tips from chat messages
    const chatTips = chatMessages
      .filter(m => m.role === "model" && m.text.includes("💡"))
      .map(m => {
        // Strip the prefix emoji and keep it clean
        return m.text.replace(/💡\s*Productivity Coaching Insight:\s*/i, "").substring(0, 100) + "...";
      });

    if (chatTips.length > 0) {
      highlights.push(...chatTips.slice(0, 2));
    } else {
      highlights.push("Daily Planner optimized: Your scheduled sequence balances focus hours with tactical buffer times.");
    }

    setAllHighlights(highlights);
    // Select the top 3 by default
    setSelectedHighlights(highlights.slice(0, 3));
  }, [isOpen, stats, tasks, chatMessages]);

  if (!isOpen) return null;

  // Toggle selection of highlights
  const handleToggleHighlight = (hl: string) => {
    if (selectedHighlights.includes(hl)) {
      setSelectedHighlights(selectedHighlights.filter(h => h !== hl));
    } else {
      if (selectedHighlights.length < 4) {
        setSelectedHighlights([...selectedHighlights, hl]);
      }
    }
  };

  // Add custom highlights
  const handleAddCustomHighlight = () => {
    if (!customHighlight.trim()) return;
    setAllHighlights([...allHighlights, customHighlight.trim()]);
    if (selectedHighlights.length < 4) {
      setSelectedHighlights([...selectedHighlights, customHighlight.trim()]);
    }
    setCustomHighlight("");
  };

  // ----------------------------------------------------
  // DRAW CANVAS FOR PNG EXPORT
  // ----------------------------------------------------
  const drawCanvas = (): HTMLCanvasElement | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const isDark = reportTheme === "dark";
    const width = 1200;
    const height = 820;

    canvas.width = width;
    canvas.height = height;

    // Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    if (isDark) {
      bgGrad.addColorStop(0, "#020617"); // slate-950
      bgGrad.addColorStop(1, "#0f172a"); // slate-900
    } else {
      bgGrad.addColorStop(0, "#f8fafc"); // slate-50
      bgGrad.addColorStop(1, "#f1f5f9"); // slate-100
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Decorative grid pattern
    ctx.strokeStyle = isDark ? "rgba(30, 41, 59, 0.4)" : "rgba(226, 232, 240, 0.6)";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 60) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 60) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    // 1. HEADER
    // Brand label
    ctx.fillStyle = isDark ? "#10b981" : "#059669"; // Emerald accent
    ctx.font = "bold 13px Inter, sans-serif";
    ctx.fillText("DEADLINE GUARDIAN AI", 50, 60);

    // Main Report Title
    ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
    ctx.font = "bold 32px Inter, sans-serif";
    ctx.fillText(reportTitle, 50, 100);

    // Subtitle & Date
    ctx.fillStyle = isDark ? "#64748b" : "#475569";
    ctx.font = "500 14px Inter, sans-serif";
    const formattedDate = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    ctx.fillText(`Weekly Performance Audit  •  Generated on ${formattedDate}`, 50, 126);

    // Top Right Logo Accent
    ctx.fillStyle = isDark ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.1)";
    ctx.beginPath();
    ctx.arc(1120, 90, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isDark ? "#10b981" : "#059669";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Small interior star/lightning inside circle
    ctx.fillStyle = isDark ? "#10b981" : "#059669";
    ctx.font = "bold 20px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚡", 1120, 90);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // 2. METRIC CARDS
    const cardData = [
      { title: "GUARDIAN SCORE", value: `${stats.completionRate}%`, sub: "Task completion rate", color: "#6366f1" },
      { title: "FOCUS HOURS", value: `${stats.dailyFocusHours}h`, sub: "Daily average focus", color: "#10b981" },
      { title: "WEEKLY CONSISTENCY", value: `${stats.weeklyConsistency}%`, sub: "Active day success", color: "#f59e0b" },
      { title: "PRODUCTIVE STREAK", value: `${stats.productivityStreak} Days`, sub: "Consecutive performance", color: "#ec4899" }
    ];

    const cardWidth = 250;
    const cardHeight = 120;
    const cardGap = 33;
    const cardY = 170;

    cardData.forEach((card, index) => {
      const cardX = 50 + index * (cardWidth + cardGap);

      // Card Background
      ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
      ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
      ctx.lineWidth = 1.5;
      
      // Draw rounded rect
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cardX, cardY, cardWidth, cardHeight, 12) : ctx.rect(cardX, cardY, cardWidth, cardHeight);
      ctx.fill();
      ctx.stroke();

      // Left Accent Color Bar
      ctx.fillStyle = card.color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cardX, cardY, 6, cardHeight, [12, 0, 0, 12]) : ctx.fillRect(cardX, cardY, 6, cardHeight);
      ctx.fill();

      // Card Title
      ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.fillText(card.title, cardX + 22, cardY + 30);

      // Card Value
      ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
      ctx.font = "bold 28px Inter, sans-serif";
      ctx.fillText(card.value, cardX + 22, cardY + 70);

      // Card Subtitle
      ctx.fillStyle = isDark ? "#64748b" : "#475569";
      ctx.font = "500 11px Inter, sans-serif";
      ctx.fillText(card.sub, cardX + 22, cardY + 98);
    });

    // 3. CHART & INSIGHTS ROW (Y: 320)
    const rowY = 320;
    const chartWidth = 590;
    const rightPanelWidth = 490;
    const rowHeight = 390;

    // --- LEFT COLUMN: TREND CHART ---
    ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
    ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(50, rowY, chartWidth, rowHeight, 16) : ctx.rect(50, rowY, chartWidth, rowHeight);
    ctx.fill();
    ctx.stroke();

    // Chart Header
    ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
    ctx.font = "bold 16px Inter, sans-serif";
    ctx.fillText("Performance & Focus Trends", 75, rowY + 35);
    ctx.fillStyle = isDark ? "#64748b" : "#64748b";
    ctx.font = "500 12px Inter, sans-serif";
    ctx.fillText("Daily completed tasks vs. structured focus hours", 75, rowY + 55);

    // Chart Area Bounding Box (Inside the card)
    const graphLeft = 100;
    const graphTop = rowY + 90;
    const graphWidth = 490;
    const graphHeight = 220;

    // Draw grid lines
    ctx.strokeStyle = isDark ? "rgba(30, 41, 59, 0.6)" : "rgba(226, 232, 240, 0.8)";
    ctx.lineWidth = 1;
    const gridLines = 4;
    for (let k = 0; k <= gridLines; k++) {
      const yVal = graphTop + (graphHeight / gridLines) * k;
      ctx.beginPath();
      ctx.moveTo(graphLeft, yVal);
      ctx.lineTo(graphLeft + graphWidth, yVal);
      ctx.stroke();

      // Axis label values (Y-axis)
      ctx.fillStyle = isDark ? "#475569" : "#94a3b8";
      ctx.font = "bold 10px Inter, sans-serif";
      const valueLabel = Math.round((6 / gridLines) * (gridLines - k));
      ctx.fillText(valueLabel.toString(), graphLeft - 22, yVal + 4);
    }

    // Chart Plotting
    const history = stats.completionHistory || [];
    const pointsCount = history.length;
    const stepX = graphWidth / (pointsCount - 1 || 1);

    // Draw Legend
    ctx.fillStyle = "#6366f1"; // Indigo
    ctx.beginPath();
    ctx.arc(430, rowY + 31, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isDark ? "#e2e8f0" : "#334155";
    ctx.font = "600 11px Inter, sans-serif";
    ctx.fillText("Focus Hours", 442, rowY + 35);

    ctx.fillStyle = "#10b981"; // Emerald
    ctx.beginPath();
    ctx.arc(525, rowY + 31, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isDark ? "#e2e8f0" : "#334155";
    ctx.font = "600 11px Inter, sans-serif";
    ctx.fillText("Completed Tasks", 537, rowY + 35);

    // Plot Focus Hours Line
    if (pointsCount > 0) {
      // Create Gradient under Line
      const focusGrad = ctx.createLinearGradient(0, graphTop, 0, graphTop + graphHeight);
      focusGrad.addColorStop(0, "rgba(99, 102, 241, 0.25)");
      focusGrad.addColorStop(1, "rgba(99, 102, 241, 0.0)");

      ctx.beginPath();
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        // Map 0 to 6 max hours
        const y = graphTop + graphHeight - (Math.min(h.focusHours, 6) / 6) * graphHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      
      // Close path for fill
      const lastX = graphLeft + (pointsCount - 1) * stepX;
      ctx.lineTo(lastX, graphTop + graphHeight);
      ctx.lineTo(graphLeft, graphTop + graphHeight);
      ctx.fillStyle = focusGrad;
      ctx.fill();

      // Draw path line
      ctx.beginPath();
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        const y = graphTop + graphHeight - (Math.min(h.focusHours, 6) / 6) * graphHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw focus dots
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        const y = graphTop + graphHeight - (Math.min(h.focusHours, 6) / 6) * graphHeight;
        ctx.fillStyle = "#6366f1";
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDark ? "#0f172a" : "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    // Plot Completed Tasks Line
    if (pointsCount > 0) {
      const completedGrad = ctx.createLinearGradient(0, graphTop, 0, graphTop + graphHeight);
      completedGrad.addColorStop(0, "rgba(16, 185, 129, 0.25)");
      completedGrad.addColorStop(1, "rgba(16, 185, 129, 0.0)");

      ctx.beginPath();
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        // Map 0 to 6 max completed
        const y = graphTop + graphHeight - (Math.min(h.completed, 6) / 6) * graphHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      
      const lastX = graphLeft + (pointsCount - 1) * stepX;
      ctx.lineTo(lastX, graphTop + graphHeight);
      ctx.lineTo(graphLeft, graphTop + graphHeight);
      ctx.fillStyle = completedGrad;
      ctx.fill();

      // Draw path line
      ctx.beginPath();
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        const y = graphTop + graphHeight - (Math.min(h.completed, 6) / 6) * graphHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw dots
      history.forEach((h, idx) => {
        const x = graphLeft + idx * stepX;
        const y = graphTop + graphHeight - (Math.min(h.completed, 6) / 6) * graphHeight;
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDark ? "#0f172a" : "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    // X-axis day labels
    history.forEach((h, idx) => {
      const x = graphLeft + idx * stepX;
      ctx.fillStyle = isDark ? "#94a3b8" : "#475569";
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(h.date, x, graphTop + graphHeight + 20);
    });
    ctx.textAlign = "left"; // Reset alignment

    // --- RIGHT COLUMN: AI COACHING HIGHLIGHTS ---
    const rightPanelX = 660;
    ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
    ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rightPanelX, rowY, rightPanelWidth, rowHeight, 16) : ctx.rect(rightPanelX, rowY, rightPanelWidth, rowHeight);
    ctx.fill();
    ctx.stroke();

    // Insights Header
    ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
    ctx.font = "bold 16px Inter, sans-serif";
    ctx.fillText("💡 Deadline Guardian AI Insights", rightPanelX + 25, rowY + 35);
    ctx.fillStyle = isDark ? "#64748b" : "#64748b";
    ctx.font = "500 12px Inter, sans-serif";
    ctx.fillText("Empathetic coaching advice & system feedback", rightPanelX + 25, rowY + 55);

    // Draw Selected Highlights
    let textY = rowY + 95;
    if (selectedHighlights.length === 0) {
      ctx.fillStyle = isDark ? "#475569" : "#94a3b8";
      ctx.font = "italic 13px Inter, sans-serif";
      ctx.fillText("No coaching highlights selected. Toggle elements", rightPanelX + 30, textY + 40);
      ctx.fillText("in the configuration panel to print them.", rightPanelX + 30, textY + 60);
    } else {
      selectedHighlights.forEach((highlight, i) => {
        // Bullet circle accent
        ctx.fillStyle = isDark ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.1)";
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(rightPanelX + 25, textY, rightPanelWidth - 50, 60, 10) : ctx.rect(rightPanelX + 25, textY, rightPanelWidth - 50, 60);
        ctx.fill();

        ctx.fillStyle = isDark ? "#10b981" : "#059669";
        ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(`Key ${i + 1}`, rightPanelX + 40, textY + 22);

        // Word wrap highlight text
        ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
        ctx.font = "500 11.5px Inter, sans-serif";
        
        const words = highlight.split(" ");
        let line = "";
        let lineCount = 0;
        const maxLineWidth = rightPanelWidth - 90;
        
        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + " ";
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxLineWidth && n > 0) {
            ctx.fillText(line, rightPanelX + 40, textY + 38 + lineCount * 14);
            line = words[n] + " ";
            lineCount++;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, rightPanelX + 40, textY + 38 + lineCount * 14);

        textY += 68; // Space to next highlight card
      });
    }

    // 4. FOOTER
    ctx.strokeStyle = isDark ? "rgba(30, 41, 59, 0.8)" : "rgba(226, 232, 240, 0.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(50, height - 60);
    ctx.lineTo(width - 50, height - 60);
    ctx.stroke();

    ctx.fillStyle = isDark ? "#475569" : "#94a3b8";
    ctx.font = "bold 11px Inter, sans-serif";
    ctx.fillText("Proactive Scheduling  •  Autonomous Procrastination Rescue  •  AI Calibration Engine", 50, height - 35);

    ctx.textAlign = "right";
    ctx.fillText("deadline-guardian.ai", width - 50, height - 35);
    ctx.textAlign = "left"; // Reset

    return canvas;
  };

  // Trigger download of canvas as PNG
  const handleExportPNG = () => {
    const canvas = drawCanvas();
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `deadline-guardian-productivity-report-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  // ----------------------------------------------------
  // GENERATE PDF VIA jspdf
  // ----------------------------------------------------
  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const isDark = reportTheme === "dark";
    
    // Page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // 1. Theme background styling
    if (isDark) {
      doc.setFillColor(15, 23, 42); // slate-900 / slate-950
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    } else {
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(0, 0, pageWidth, pageHeight, "F");
    }

    // Draw header color banner strip
    doc.setFillColor(16, 185, 129); // Emerald
    doc.rect(0, 0, pageWidth, 5, "F");

    // Header margins
    let currentY = 18;

    // BRAND LOGO LABEL
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text("DEADLINE GUARDIAN AI", 15, currentY);
    currentY += 8;

    // REPORT TITLE
    doc.setFontSize(22);
    doc.setTextColor(isDark ? 255 : 15, isDark ? 255 : 23, isDark ? 255 : 42);
    doc.text(reportTitle, 15, currentY);
    currentY += 6;

    // REPORT SUBTITLE / DATE
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(isDark ? 148 : 71, isDark ? 163 : 85, isDark ? 184 : 105);
    const formattedDate = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    doc.text(`Weekly Performance Audit  |  Generated on ${formattedDate}`, 15, currentY);
    currentY += 12;

    // Decorative line separator
    doc.setDrawColor(isDark ? 30 : 226, isDark ? 41 : 232, isDark ? 59 : 240);
    doc.setLineWidth(0.4);
    doc.line(15, currentY, pageWidth - 15, currentY);
    currentY += 12;

    // 2. METRIC CARDS GRID
    // 2 columns, 2 rows of metrics cards
    const metrics = [
      { label: "GUARDIAN SCORE", val: `${stats.completionRate}%`, desc: "Weekly overall completion", color: [99, 102, 241] },
      { label: "FOCUS DURATION", val: `${stats.dailyFocusHours} hrs / day`, desc: "Structured deep work", color: [16, 185, 129] },
      { label: "WEEKLY CONSISTENCY", val: `${stats.weeklyConsistency}%`, desc: "Successful active days", color: [245, 158, 11] },
      { label: "PRODUCTIVE STREAK", val: `${stats.productivityStreak} Days`, desc: "Consecutive performance", color: [236, 72, 153] }
    ];

    const cardW = 85;
    const cardH = 26;
    const spacing = 10;
    const initialCardX = 15;

    metrics.forEach((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cardX = initialCardX + col * (cardW + spacing);
      const cardY = currentY + row * (cardH + spacing);

      // Card Box Background
      doc.setFillColor(isDark ? 30 : 255, isDark ? 41 : 255, isDark ? 59 : 255);
      doc.rect(cardX, cardY, cardW, cardH, "F");

      // Card Side Accent Color
      doc.setFillColor(m.color[0], m.color[1], m.color[2]);
      doc.rect(cardX, cardY, 2, cardH, "F");

      // Label
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(isDark ? 148 : 100, isDark ? 163 : 116, isDark ? 184 : 139);
      doc.text(m.label, cardX + 6, cardY + 6);

      // Value
      doc.setFontSize(16);
      doc.setTextColor(isDark ? 255 : 15, isDark ? 255 : 23, isDark ? 255 : 42);
      doc.text(m.val, cardX + 6, cardY + 15);

      // Description
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(isDark ? 100 : 71, isDark ? 116 : 85, isDark ? 139 : 105);
      doc.text(m.desc, cardX + 6, cardY + 21);
    });

    currentY += (cardH * 2) + spacing + 12;

    // Divider Line
    doc.setDrawColor(isDark ? 30 : 226, isDark ? 41 : 232, isDark ? 59 : 240);
    doc.line(15, currentY, pageWidth - 15, currentY);
    currentY += 12;

    // 3. PERFORMANCE TRENDS VECTOR GRAPH
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(isDark ? 255 : 15, isDark ? 255 : 23, isDark ? 255 : 42);
    doc.text("Performance & Focus Trends", 15, currentY);
    currentY += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(isDark ? 148 : 100, isDark ? 163 : 116, isDark ? 184 : 139);
    doc.text("Audit logs of focus hours alongside target tasks conquered.", 15, currentY);
    currentY += 10;

    // Draw Graph Box
    const graphW = 180;
    const graphH = 50;
    const graphX = 15;
    const graphY = currentY;

    doc.setFillColor(isDark ? 15 : 255, isDark ? 23 : 255, isDark ? 42 : 255);
    doc.setDrawColor(isDark ? 30 : 226, isDark ? 41 : 232, isDark ? 59 : 240);
    doc.rect(graphX, graphY, graphW, graphH, "FD");

    // Draw internal grid lines
    const hLines = 3;
    for (let r = 0; r <= hLines; r++) {
      const lineY = graphY + (graphH / hLines) * r;
      doc.setDrawColor(isDark ? 30 : 241, isDark ? 41 : 245, isDark ? 59 : 249);
      doc.setLineWidth(0.2);
      doc.line(graphX, lineY, graphX + graphW, lineY);

      // Y-axis ticks
      doc.setFontSize(7);
      doc.setTextColor(isDark ? 100 : 148, isDark ? 116 : 163, isDark ? 139 : 184);
      const labelVal = Math.round((6 / hLines) * (hLines - r));
      doc.text(labelVal.toString(), graphX - 4, lineY + 1.5, { align: "right" });
    }

    // Map history points
    const history = stats.completionHistory || [];
    const pointsCount = history.length;
    const stepX = graphW / (pointsCount - 1 || 1);

    // Plot Focus Hours Line (Indigo)
    doc.setLineWidth(1.2);
    doc.setDrawColor(99, 102, 241);
    for (let p = 0; p < pointsCount - 1; p++) {
      const x1 = graphX + p * stepX;
      const y1 = graphY + graphH - (Math.min(history[p].focusHours, 6) / 6) * graphH;
      const x2 = graphX + (p + 1) * stepX;
      const y2 = graphY + graphH - (Math.min(history[p + 1].focusHours, 6) / 6) * graphH;
      doc.line(x1, y1, x2, y2);
    }

    // Plot Completed Tasks Line (Emerald)
    doc.setDrawColor(16, 185, 129);
    for (let p = 0; p < pointsCount - 1; p++) {
      const x1 = graphX + p * stepX;
      const y1 = graphY + graphH - (Math.min(history[p].completed, 6) / 6) * graphH;
      const x2 = graphX + (p + 1) * stepX;
      const y2 = graphY + graphH - (Math.min(history[p + 1].completed, 6) / 6) * graphH;
      doc.line(x1, y1, x2, y2);
    }

    // Draw X-axis day text labels
    history.forEach((h, idx) => {
      const xText = graphX + idx * stepX;
      doc.setFontSize(7.5);
      doc.setTextColor(isDark ? 148 : 71, isDark ? 163 : 85, isDark ? 184 : 105);
      doc.text(h.date, xText, graphY + graphH + 4, { align: "center" });
    });

    // Draw graph legend
    doc.setFillColor(99, 102, 241); // Indigo Focus
    doc.rect(pageWidth - 65, currentY - 8, 3, 3, "F");
    doc.setFontSize(7.5);
    doc.setTextColor(isDark ? 255 : 47, isDark ? 255 : 85, isDark ? 255 : 105);
    doc.text("Focus Duration", pageWidth - 59, currentY - 5.5);

    doc.setFillColor(16, 185, 129); // Emerald Tasks
    doc.rect(pageWidth - 35, currentY - 8, 3, 3, "F");
    doc.text("Completed", pageWidth - 29, currentY - 5.5);

    currentY += graphH + 15;

    // Divider Line
    doc.setDrawColor(isDark ? 30 : 226, isDark ? 41 : 232, isDark ? 59 : 240);
    doc.line(15, currentY, pageWidth - 15, currentY);
    currentY += 10;

    // 4. AI COACHING INSIGHTS
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(isDark ? 255 : 15, isDark ? 255 : 23, isDark ? 255 : 42);
    doc.text("Deadline Guardian AI Coaching Highlights", 15, currentY);
    currentY += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(isDark ? 148 : 100, isDark ? 163 : 116, isDark ? 184 : 139);
    doc.text("Intelligent advice and feedback custom-calibrated from active work cycles.", 15, currentY);
    currentY += 6;

    // Draw Insights Text Block
    if (selectedHighlights.length === 0) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("No coaching highlights selected.", 15, currentY + 6);
    } else {
      selectedHighlights.forEach((hl, i) => {
        const boxH = 15;
        // Background card for each bullet
        doc.setFillColor(isDark ? 30 : 241, isDark ? 41 : 245, isDark ? 59 : 249);
        doc.rect(15, currentY, pageWidth - 30, boxH, "F");

        // Vertical highlight bar
        doc.setFillColor(16, 185, 129);
        doc.rect(15, currentY, 1.5, boxH, "F");

        // Text
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(16, 185, 129);
        doc.text(`HIGHLIGHT ${i + 1}`, 19, currentY + 4.5);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(isDark ? 226 : 51, isDark ? 232 : 65, isDark ? 240 : 85);
        
        // Wrap text to avoid overflow
        const splitText = doc.splitTextToSize(hl, pageWidth - 40);
        doc.text(splitText, 19, currentY + 9);

        currentY += boxH + 3;
      });
    }

    // 5. FOOTER
    doc.setDrawColor(isDark ? 30 : 226, isDark ? 41 : 232, isDark ? 59 : 240);
    doc.setLineWidth(0.3);
    doc.line(15, pageHeight - 16, pageWidth - 15, pageHeight - 16);

    doc.setFontSize(7.5);
    doc.setTextColor(isDark ? 100 : 148, isDark ? 116 : 163, isDark ? 139 : 184);
    doc.text("Proactive Scheduling  *  Autonomous Procrastination Rescue  *  AI Calibration Engine", 15, pageHeight - 10);
    doc.text("deadline-guardian.ai", pageWidth - 15, pageHeight - 10, { align: "right" });

    // Save PDF
    doc.save(`deadline-guardian-productivity-report-${Date.now()}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[90vh] md:h-auto max-h-[90vh]">
        
        {/* Left Side: Dynamic Preview Screen (Dark theme matches by default) */}
        <div className="flex-1 bg-slate-950 p-6 flex flex-col justify-between border-r border-slate-800/60 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> Report Live Preview
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                reportTheme === "dark" 
                  ? "bg-slate-900 text-slate-300 border border-slate-800" 
                  : "bg-white text-slate-700 border border-slate-200"
              }`}>
                {reportTheme === "dark" ? "Guardian Cosmic Theme" : "Classic Executive Theme"}
              </span>
            </div>

            {/* Simulated Card Preview */}
            <div className={`p-6 rounded-2xl border transition-colors ${
              reportTheme === "dark" 
                ? "bg-slate-900 border-slate-800 text-white" 
                : "bg-slate-50 border-slate-200 text-slate-900"
            }`}>
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className={`text-[10px] font-black tracking-widest uppercase ${
                    reportTheme === "dark" ? "text-emerald-400" : "text-emerald-600"
                  }`}>
                    DEADLINE GUARDIAN AI
                  </span>
                  <h4 className="text-xl font-bold tracking-tight mt-1">{reportTitle}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live Performance Analytics  •  {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                  reportTheme === "dark" ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                }`}>
                  ⚡
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className={`p-3 rounded-xl border ${
                  reportTheme === "dark" ? "bg-slate-950/60 border-slate-850" : "bg-white border-slate-100 shadow-sm"
                }`}>
                  <span className="text-[9px] text-slate-500 font-bold block">GUARDIAN SCORE</span>
                  <span className="text-lg font-black font-mono block mt-1 text-indigo-500">{stats.completionRate}%</span>
                </div>
                <div className={`p-3 rounded-xl border ${
                  reportTheme === "dark" ? "bg-slate-950/60 border-slate-850" : "bg-white border-slate-100 shadow-sm"
                }`}>
                  <span className="text-[9px] text-slate-500 font-bold block">DAILY FOCUS HOURS</span>
                  <span className="text-lg font-black font-mono block mt-1 text-emerald-500">{stats.dailyFocusHours}h</span>
                </div>
                <div className={`p-3 rounded-xl border ${
                  reportTheme === "dark" ? "bg-slate-950/60 border-slate-850" : "bg-white border-slate-100 shadow-sm"
                }`}>
                  <span className="text-[9px] text-slate-500 font-bold block">WEEKLY CONSISTENCY</span>
                  <span className="text-lg font-black font-mono block mt-1 text-amber-500">{stats.weeklyConsistency}%</span>
                </div>
                <div className={`p-3 rounded-xl border ${
                  reportTheme === "dark" ? "bg-slate-950/60 border-slate-850" : "bg-white border-slate-100 shadow-sm"
                }`}>
                  <span className="text-[9px] text-slate-500 font-bold block">PRODUCTIVE STREAK</span>
                  <span className="text-lg font-black font-mono block mt-1 text-pink-500">{stats.productivityStreak} Days</span>
                </div>
              </div>

              {/* Trend summary label */}
              <div className="mb-6">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Performance History</span>
                <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                  reportTheme === "dark" ? "bg-slate-950/40 border-slate-850 text-slate-300" : "bg-white border-slate-100 text-slate-600 shadow-sm"
                }`}>
                  <span>Mon - Sun Focus Hours:</span>
                  <span className="font-mono font-bold text-emerald-500">
                    {stats.completionHistory?.map(h => h.focusHours).join("h → ") || "0h"}h
                  </span>
                </div>
              </div>

              {/* Highlights List */}
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">AI Coaching Highlights</span>
                {selectedHighlights.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No highlights selected yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedHighlights.map((hl, i) => (
                      <li key={i} className={`p-2.5 rounded-lg text-xs leading-relaxed flex gap-2 border ${
                        reportTheme === "dark" 
                          ? "bg-slate-950/40 border-emerald-500/10 text-slate-300" 
                          : "bg-white border-emerald-500/10 text-slate-700 shadow-sm"
                      }`}>
                        <span className="text-emerald-500 font-black">✔</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-600 mt-6 pt-4 border-t border-slate-900">
            Preview reflects format only. Exported outputs will generate fully vectorized charts, high-definition assets, and official branding headers.
          </div>
        </div>

        {/* Right Side: Options and Configurations */}
        <div className="w-full md:w-[420px] p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <Settings className="w-4.5 h-4.5 text-indigo-400" />
                  Report Calibration
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Customize your weekly download parameters.</p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-850 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* REPORT TITLE INPUT */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400">Report Title</label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                maxLength={45}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="Weekly Productivity Summary"
              />
            </div>

            {/* THEME SELECTOR */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400">Visual Theme Style</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setReportTheme("dark")}
                  className={`text-xs font-semibold py-2.5 rounded-xl border transition-all ${
                    reportTheme === "dark"
                      ? "bg-indigo-500/10 border-indigo-500 text-indigo-400"
                      : "bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  Cosmic Dark
                </button>
                <button
                  onClick={() => setReportTheme("light")}
                  className={`text-xs font-semibold py-2.5 rounded-xl border transition-all ${
                    reportTheme === "light"
                      ? "bg-indigo-500/10 border-indigo-500 text-indigo-400"
                      : "bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  Classic Executive
                </button>
              </div>
            </div>

            {/* AI HIGHLIGHTS MULTI-SELECT */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400">AI Coaching Highlights (Max 3)</label>
                <span className="text-[10px] font-bold text-indigo-400">{selectedHighlights.length}/3 Selected</span>
              </div>

              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {allHighlights.map((hl, idx) => {
                  const isSelected = selectedHighlights.includes(hl);
                  return (
                    <div
                      key={idx}
                      onClick={() => handleToggleHighlight(hl)}
                      className={`p-2.5 rounded-xl text-[11px] leading-relaxed border cursor-pointer transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? "bg-emerald-500/5 border-emerald-500/30 text-emerald-300"
                          : "bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-800 hover:text-slate-400"
                      }`}
                    >
                      <div className={`mt-0.5 shrink-0 w-4 h-4 rounded border flex items-center justify-center ${
                        isSelected ? "bg-emerald-500 border-emerald-500 text-slate-950" : "border-slate-800"
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="line-clamp-2">{hl}</span>
                    </div>
                  );
                })}
              </div>

              {/* Add custom highlight input */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customHighlight}
                  onChange={(e) => setCustomHighlight(e.target.value)}
                  placeholder="Add your own custom highlight..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleAddCustomHighlight}
                  className="px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* EXPORT ACTION BUTTONS */}
          <div className="space-y-2 mt-6 pt-4 border-t border-slate-800">
            <button
              onClick={handleExportPDF}
              className="w-full text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" /> Download PDF Report
            </button>
            <button
              onClick={handleExportPNG}
              className="w-full text-xs font-bold bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-4 h-4 text-emerald-400" /> Download Shareable Image (PNG)
            </button>
          </div>
        </div>

      </div>

      {/* Hidden virtual canvas for raster generation */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
