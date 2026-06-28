import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, Volume2, Sparkles, AlertCircle } from "lucide-react";
import { ChatMessage } from "../types";

interface VoiceAssistantProps {
  onAddParsedTask: (taskData: any) => void;
  onRefreshSchedule: () => void;
  currentTasks: any[];
  id?: string;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  onAddParsedTask,
  onRefreshSchedule,
  currentTasks,
  id
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Hello! I am your Deadline Guardian AI Assistant. Click the mic and ask me things like 'What should I do now?' or 'Add a physics assignment due tomorrow'!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript.trim()) {
        handleSendMessage(transcript, true);
      }
    };

    recognitionRef.current = rec;
  }, []);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle Text To Speech speak back
  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      // Cancel any ongoing speaking first
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      // Select a clear voice if available
      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural"));
      if (naturalVoice) utterance.voice = naturalVoice;

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleToggleListening = () => {
    if (!speechSupported) return;

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      // Cancel speech back if user talks
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      recognitionRef.current?.start();
    }
  };

  const handleSendMessage = async (textToSend: string, wasVoice = false) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVoice: wasVoice
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/voice/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: textToSend,
          currentTasks
        })
      });

      if (!response.ok) throw new Error("Voice API failed");
      const data = await response.json();

      // Add model response
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "model",
        text: data.voiceResponse || "Command parsed successfully.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
      speakText(assistantMsg.text);

      // Perform reactive actions based on model decision
      if (data.action === "add_task" && data.parsedData) {
        onAddParsedTask(data.parsedData);
      } else if (data.action === "show_schedule") {
        onRefreshSchedule();
      }
    } catch (e) {
      console.error("Error sending voice message", e);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: "I experienced issues parsing your command. Please double check that you have a stable network connection.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id={id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col h-[400px]">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Volume2 className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Voice & Coach Assistant</h3>
        </div>
        {isSpeaking && (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-3 bg-emerald-400 rounded animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1.5 h-4.5 bg-emerald-400 rounded animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1.5 h-3 bg-emerald-400 rounded animate-bounce" />
            <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono ml-1">AI Speaking</span>
          </div>
        )}
      </div>

      {/* Messages Sandbox */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
              msg.role === "user"
                ? "bg-emerald-600 text-white rounded-tr-none"
                : "bg-slate-950 border border-slate-850 text-slate-300 rounded-tl-none"
            }`}>
              {msg.text}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 font-mono">
              {msg.timestamp} {msg.isVoice ? "• Spoken" : ""}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center space-x-2 text-slate-500 mr-auto p-3.5 bg-slate-950 border border-slate-850 rounded-2xl rounded-tl-none max-w-[85%]">
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
            <span className="text-xs text-slate-400 font-medium ml-1">AI Thinking...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Audio visualization & Speech recognition UI */}
      {isListening && (
        <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 mb-4 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-200">Listening to your command...</span>
          </div>
          <div className="flex items-end gap-0.5 h-6">
            <div className="w-1 h-3 bg-emerald-500 rounded animate-bounce [animation-delay:-0.4s]" />
            <div className="w-1 h-5 bg-emerald-500 rounded animate-bounce [animation-delay:-0.2s]" />
            <div className="w-1 h-4 bg-emerald-500 rounded animate-bounce [animation-delay:-0.6s]" />
            <div className="w-1 h-6 bg-emerald-500 rounded animate-bounce [animation-delay:-0.1s]" />
            <div className="w-1 h-2 bg-emerald-500 rounded animate-bounce [animation-delay:-0.3s]" />
          </div>
        </div>
      )}

      {/* Inputs Bar */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Toggle Speech */}
        <button
          onClick={handleToggleListening}
          className={`p-3.5 rounded-xl border transition-all ${
            !speechSupported 
              ? "bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed" 
              : isListening
              ? "bg-rose-500/20 border-rose-500 text-rose-400 shadow-lg shadow-rose-950/20"
              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
          }`}
          title={speechSupported ? "Talk to your assistant" : "Voice input is not supported in your browser"}
        >
          {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
        </button>

        {/* Text Box Input */}
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder={speechSupported ? "Ask or type a command..." : "Type a command..."}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputText, false)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
          />
          <button
            onClick={() => handleSendMessage(inputText, false)}
            className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-emerald-400 rounded-lg hover:bg-slate-900 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
