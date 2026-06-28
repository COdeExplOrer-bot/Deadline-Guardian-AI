import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Sparkles, User, BrainCircuit, RefreshCw, Volume2, HelpCircle } from "lucide-react";
import { ChatMessage, Task } from "../types";

interface CoachingChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, isVoice?: boolean) => void;
  isLoading: boolean;
  currentTasks: Task[];
  id?: string;
}

export const CoachingChat: React.FC<CoachingChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  currentTasks,
  id
}) => {
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [voiceSynthesisSupported, setVoiceSynthesisSupported] = useState(false);
  const [showVoiceError, setShowVoiceError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if SpeechSynthesis is available
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setVoiceSynthesisSupported(true);
    }
  }, []);

  // Speak the last message if it comes from the model and was triggered via voice
  useEffect(() => {
    if (messages.length > 0 && voiceSynthesisSupported) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "model" && lastMessage.isVoice) {
        speakText(lastMessage.text);
      }
    }
  }, [messages, voiceSynthesisSupported]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // cancel current speech
    const utterance = new SpeechSynthesisUtterance(text);
    // Find a good premium-sounding English voice if possible
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google"));
    if (premiumVoice) {
      utterance.voice = premiumVoice;
    }
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  // Mock voice recognition using browser speech recognition API
  const handleToggleVoice = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setShowVoiceError(true);
      setTimeout(() => setShowVoiceError(false), 4000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsRecording(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onSendMessage(transcript, true);
      }
      setIsRecording(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleSuggestedPrompt = (prompt: string) => {
    onSendMessage(prompt);
  };

  return (
    <div
      id={id}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[520px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Guardian AI Coach & Voice Assistant</h3>
            <span className="text-[10px] text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Active coaching & vocal listener
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => {
          const isModel = msg.role === "model";
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${isModel ? "mr-auto" : "ml-auto flex-row-reverse"}`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${
                isModel ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "bg-slate-800 text-slate-300"
              }`}>
                {isModel ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className="space-y-1">
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  isModel 
                    ? "bg-slate-950 border border-slate-850 text-slate-200" 
                    : "bg-indigo-600 text-white font-medium"
                }`}>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
                
                {isModel && voiceSynthesisSupported && (
                  <button 
                    onClick={() => speakText(msg.text)}
                    className="text-[10px] text-slate-500 hover:text-indigo-400 flex items-center gap-1 transition-colors px-1 py-0.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="p-2.5 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-spin">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="p-3.5 rounded-2xl text-xs bg-slate-950 border border-slate-850 text-slate-400 italic">
              Guardian AI is processing your request...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Voice Commands */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2 flex items-center gap-1">
            <HelpCircle className="w-3 h-3" /> Quick commands or questions:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSuggestedPrompt("What is most urgent now?")}
              className="text-[11px] font-medium bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 px-3 py-1.5 rounded-xl transition-all"
            >
              ❓ "What is urgent?"
            </button>
            <button
              onClick={() => handleSuggestedPrompt("Give me a procrastination rescue coaching tip")}
              className="text-[11px] font-medium bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 px-3 py-1.5 rounded-xl transition-all"
            >
              💡 "Help me bypass procrastination"
            </button>
            <button
              onClick={() => handleSuggestedPrompt("Show me a productive sequence for today's tasks")}
              className="text-[11px] font-medium bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 px-3 py-1.5 rounded-xl transition-all"
            >
              📅 "What is my sequence?"
            </button>
          </div>
        </div>
      )}

      {/* Voice Error Banner */}
      {showVoiceError && (
        <div className="mb-2 p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[10px] text-rose-400 font-medium flex items-center gap-1.5 animate-pulse">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          Speech recognition is not fully supported in this browser or iframe context. Please use keyboard input!
        </div>
      )}

      {/* Input Form */}
      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-slate-800">
        <button
          onClick={handleToggleVoice}
          title="Toggle Voice Mode"
          className={`p-3 rounded-xl border transition-all ${
            isRecording 
              ? "bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse" 
              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-slate-700"
          }`}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          placeholder={isRecording ? "Listening to your voice..." : "Ask AI or say: 'Add task: study...'"}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isRecording}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
        />

        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white disabled:text-slate-650 transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
