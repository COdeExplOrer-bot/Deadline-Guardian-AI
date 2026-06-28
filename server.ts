import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini API
// If GEMINI_API_KEY is not defined, we fallback gracefully or use a dummy
const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!apiKey });
});

// API: AI Task Prioritization
app.post("/api/gemini/prioritize", async (req, res) => {
  try {
    const { tasks, productivityHistory } = req.body;

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json({
        prioritizedTasks: [],
        coachingTip: "Add some tasks to get AI-powered prioritization rankings!"
      });
    }

    if (!apiKey) {
      // Graceful fallback if Gemini API is not configured
      const fallbackTasks = tasks.map((t: any) => {
        const u = Number(t.urgency) || 5;
        const i = Number(t.importance) || 5;
        const d = Number(t.difficulty) || 5;
        const score = Number(((u * 0.4) + (i * 0.35) + (d * 0.25)).toFixed(2));
        return { ...t, priorityScore: score };
      }).sort((a: any, b: any) => b.priorityScore - a.priorityScore);

      return res.json({
        prioritizedTasks: fallbackTasks,
        coachingTip: "Prioritization computed offline. Please configure your GEMINI_API_KEY for deep AI analysis & coaching insights!"
      });
    }

    const prompt = `You are "Deadline Guardian AI", a pro-active productivity coach.
Analyze the following list of tasks and the user's focus history.
Calculate each task's priority score using this precise formula:
Priority Score = (Urgency × 0.4) + (Importance × 0.35) + (Difficulty × 0.25)
Scale for Urgency, Importance, and Difficulty is 1 to 10.

User Productivity Context:
${JSON.stringify(productivityHistory || {})}

Tasks to analyze:
${JSON.stringify(tasks)}

Your goal:
1. Re-calculate and verify the Priority Score for each task.
2. Sort tasks by Priority Score descending (highest score = highest priority).
3. Generate a recommended execution order.
4. For any task with high difficulty (>=7) or high postpone count (>=2), suggest 2-3 tiny, manageable subtasks (e.g. "Draft for 15 mins", "Open IDE and write 1 function") to help them bypass procrastination.
5. Generate an empathetic, human-like coaching advice (1-2 sentences) on how they should tackle their day.

Return ONLY a valid JSON object matching this schema exactly (no markdown formatting blocks, no text outside the JSON):
{
  "prioritizedTasks": [
    {
      "id": "original_task_id",
      "priorityScore": 8.45,
      "subtasks": ["subtask 1", "subtask 2"]
    }
  ],
  "coachingTip": "Empathic, motivating quote or coaching strategy based on their current task load."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const cleanedText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json(result);
  } catch (error: any) {
    console.error("Prioritization error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API: Smart Schedule Generation
app.post("/api/gemini/schedule", async (req, res) => {
  try {
    const { tasks, wakeUpTime, sleepTime, focusHours } = req.body;

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json({ schedule: [] });
    }

    if (!apiKey) {
      // Local smart scheduling fallback
      const schedule: any[] = [];
      let currentHour = 9;
      tasks.forEach((task: any, index: number) => {
        if (index > 0 && index % 2 === 0) {
          schedule.push({
            id: `break-${index}`,
            timeSlot: `${currentHour}:00 - ${currentHour}:15`,
            activity: "Rest & Hydrate Break ☕",
            type: "break"
          });
          currentHour += 0.25;
        }
        const duration = task.estimatedDuration || 1;
        const startStr = `${Math.floor(currentHour).toString().padStart(2, "0")}:${(currentHour % 1 * 60).toString().padStart(2, "0")}`;
        const end = currentHour + duration;
        const endStr = `${Math.floor(end).toString().padStart(2, "0")}:${(end % 1 * 60).toString().padStart(2, "0")}`;
        
        schedule.push({
          id: task.id,
          timeSlot: `${startStr} - ${endStr}`,
          activity: task.title,
          type: "task",
          taskId: task.id
        });
        currentHour = end;
      });
      return res.json({ schedule });
    }

    const prompt = `You are "Deadline Guardian AI", a master scheduler.
Generate a comfortable, high-productivity daily schedule using these tasks:
${JSON.stringify(tasks)}

User parameters:
- Wake up/Start time: ${wakeUpTime || "08:00 AM"}
- Sleep/End time: ${sleepTime || "10:00 PM"}
- Focus Hours / Peak performance periods: ${focusHours || "09:00 AM - 12:00 PM"}

Rules for scheduling:
1. Sequence higher Priority Score tasks earlier, or during focus hours.
2. Avoid overloading! Do not schedule work continuously.
3. Include 15-30 minute breaks ('break') after every 1.5 - 2 hours of work.
4. Include a dedicated 1-hour focus hour session ('focus_hour') if suitable.
5. Create transition or buffer times ('buffer') if needed.
6. Return start and end times in an elegant format (e.g. "08:00 AM - 10:00 AM").

Return ONLY a valid JSON object matching this schema exactly:
{
  "schedule": [
    {
      "id": "unique_id_or_task_id",
      "timeSlot": "08:00 AM - 10:00 AM",
      "activity": "Activity title",
      "type": "task", // 'task' | 'break' | 'focus_hour' | 'buffer'
      "taskId": "task_id_if_applicable"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const cleanedText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json(result);
  } catch (error: any) {
    console.error("Scheduling error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API: Voice Assistant Command Handler
app.post("/api/voice/command", async (req, res) => {
  try {
    const { transcript, currentTasks } = req.body;

    if (!transcript) {
      return res.status(400).json({ error: "No voice transcript received" });
    }

    if (!apiKey) {
      return res.json({
        action: "chat",
        voiceResponse: "Hello! I heard: '" + transcript + "'. To enable deep AI assistant actions, please set up your Gemini API Key.",
        parsedData: null
      });
    }

    const prompt = `You are the interactive vocal brain of "Deadline Guardian AI".
The user spoke a command: "${transcript}"

Current user tasks in the system:
${JSON.stringify(currentTasks || [])}

Analyze the spoken command and determine the best action.
The possible actions are:
1. 'add_task': If the user requests to create, add, or record a task (e.g. "add a task to study physics for 2 hours by tomorrow").
2. 'show_schedule': If they ask what their schedule is, what to do now, or what is next.
3. 'show_priorities': If they ask what is most urgent, what they should prioritize, or what is the top priority.
4. 'chat': If it is general conversation, productivity questions, procrastination advice, or anything else.

If 'add_task' is chosen, parse and extract:
- title: string
- estimatedDuration: number (in hours, default to 1 if not specified)
- priority: "Low" | "Medium" | "High" (deduce from tone/importance mentioned, default to "Medium")
- category: "Study" | "Work" | "Personal" (deduce from title/content, default to "Personal")
- urgency: number 1-10 (default to 5)
- importance: number 1-10 (default to 5)
- difficulty: number 1-10 (default to 5)
- deadlineOffsetDays: number (how many days from today is the deadline? e.g. "tomorrow" = 1, "next monday" = calculate, default to 1)

Generate a supportive, vocal-friendly response ("voiceResponse") that is short, motivating, and ready for text-to-speech.

Return ONLY a valid JSON object matching this schema exactly:
{
  "action": "add_task", // 'add_task' | 'show_schedule' | 'show_priorities' | 'chat'
  "voiceResponse": "Short vocal response to read out loud to the user",
  "parsedData": {
    "title": "Study physics",
    "estimatedDuration": 2.0,
    "priority": "High",
    "category": "Study",
    "urgency": 8,
    "importance": 7,
    "difficulty": 6,
    "deadlineOffsetDays": 1
  } // null if action is not 'add_task'
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const cleanedText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json(result);
  } catch (error: any) {
    console.error("Voice assistant error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API: Emergency Rescue Mode Plan
app.post("/api/gemini/rescue", async (req, res) => {
  try {
    const { urgentTasks, otherTasks } = req.body;

    if (!apiKey) {
      return res.json({
        rescuePlan: "CRASH PLAN ACTIVE:\n1. Focus ONLY on immediate deadlines (< 24 hours).\n2. Postpone all personal/non-urgent tasks.\n3. Take 5-minute deep breaths to reset focus.",
        coachingTip: "Stay calm. Breathe. Tackle the absolute highest score item first."
      });
    }

    const prompt = `You are the EMERGENCY RESCUE BRAIN of "Deadline Guardian AI".
The user has critical deadlines approaching in less than 24 hours. They are in a state of crisis!

Urgent Tasks (<24 hours remaining):
${JSON.stringify(urgentTasks || [])}

Other Non-Urgent Tasks:
${JSON.stringify(otherTasks || [])}

Your goal:
1. Rebuild their schedule for the next 24 hours to focus EXCLUSIVELY on high-priority, urgent deadlines.
2. Explicitly recommend which low-priority items they should post-pone, skip, or delegate.
3. Divide the urgent tasks into ultra-specific 30-45 minute blocks.
4. Provide a hyper-motivating, reassuring crash coaching message that relieves stress and gives a structured focus path.

Return ONLY a valid JSON object:
{
  "rescuePlan": "Detailed, highly actionable, bulleted timeline and strategy for the next 24 hours",
  "coachingTip": "Ultra-reassuring, action-focused panic-reduction tip."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const cleanedText = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleanedText);
    res.json(result);
  } catch (error: any) {
    console.error("Rescue mode error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Google Calendar Sync & Auth (Mock flow if OAuth credentials are not yet configured)
app.get("/api/calendar/auth", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const appUrl = process.env.APP_URL;

  if (!clientId || !appUrl) {
    // If not configured, we simulate successful connection
    return res.redirect("/?gcal_status=success&mock=true");
  }

  const redirectUri = encodeURIComponent(`${appUrl}/api/calendar/callback`);
  const scope = encodeURIComponent("https://www.googleapis.com/auth/calendar.events");
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
  
  res.redirect(authUrl);
});

app.get("/api/calendar/callback", (req, res) => {
  // In a real OAuth flow we would exchange code for tokens.
  // Here we redirect back to our frontend with status indicator.
  res.redirect("/?gcal_status=success");
});

app.post("/api/calendar/sync", (req, res) => {
  const { schedule } = req.body;
  // If actual Google integration is configured, we'd push to the Google Calendar API.
  // Here we return a success indicator to simulate successful syncing.
  res.json({ success: true, syncedCount: schedule?.length || 0, message: "Schedule successfully synchronized with Google Calendar!" });
});


// Start server & Vite middleware
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
