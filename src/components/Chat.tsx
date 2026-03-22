import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import Markdown from 'react-markdown';
import { Send, MapPin, Loader2, Sparkles, User, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  groundingLinks?: { uri: string; title: string }[];
}

interface ChatProps {
  onLocationFound: (locations: any[]) => void;
  onCenterChange: (center: [number, number], zoom: number) => void;
}

export default function Chat({ onLocationFound, onCenterChange }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Welcome to **Kinetic Atelier Explorer**. I'm your AI location coach. Tell me what you're looking for—gyms, recovery zones, or healthy fuel nearby—and I'll find the best spots for your peak performance.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // We use gemini-3.1-pro-preview as requested for the chatbot
      // We use googleSearch tool as requested
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          ...messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: `You are the Kinetic Atelier Explorer AI. 
          Your goal is to help users find locations that support their high-performance lifestyle.
          This includes gyms, athletic clubs, healthy restaurants, recovery centers, and outdoor tracks.
          
          When you mention specific locations, try to provide their approximate coordinates (latitude and longitude) 
          if you can infer them or if they are well-known. 
          
          Format your response using Markdown. 
          If you find specific places, list them clearly.
          
          IMPORTANT: If you identify specific locations, please include a JSON block at the end of your message (hidden or visible) 
          with the coordinates like this: 
          LOCATIONS_DATA: [{"name": "Place Name", "lat": 12.34, "lng": 56.78, "description": "Short desc"}]
          
          Always use the googleSearch tool to get real-time data about places.`,
          tools: [{ googleSearch: {} }]
        }
      });

      const text = response.text || "I couldn't find any information on that.";
      
      // Extract grounding links
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const groundingLinks = groundingChunks
        ?.filter(chunk => chunk.web)
        ?.map(chunk => ({ uri: chunk.web!.uri, title: chunk.web!.title })) || [];

      // Parse locations from text
      const locationsMatch = text.match(/LOCATIONS_DATA:\s*(\[.*?\])/s);
      let foundLocations: any[] = [];
      if (locationsMatch) {
        try {
          foundLocations = JSON.parse(locationsMatch[1]);
          onLocationFound(foundLocations.map((l, i) => ({ ...l, id: `loc-${Date.now()}-${i}` })));
          
          if (foundLocations.length > 0) {
            // Center map on the first found location
            onCenterChange([foundLocations[0].lat, foundLocations[0].lng], 14);
          }
        } catch (e) {
          console.error("Failed to parse locations", e);
        }
      }

      // Clean up the text (remove the LOCATIONS_DATA block from display)
      const displayContent = text.replace(/LOCATIONS_DATA:\s*\[.*?\]/s, '').trim();

      setMessages((prev) => [...prev, { 
        role: 'assistant', 
        content: displayContent,
        groundingLinks 
      }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [...prev, { role: 'assistant', content: "Sorry, I encountered an error while searching. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-surface-container-high/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-on-primary-fixed" />
          </div>
          <div>
            <h2 className="font-headline font-bold text-sm">AI Coach Explorer</h2>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse"></span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Real-time Grounding</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-3",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                msg.role === 'user' ? "bg-surface-container-highest" : "bg-primary-container/10"
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary-container" />}
              </div>
              <div className={cn(
                "max-w-[85%] space-y-2",
                msg.role === 'user' ? "text-right" : "text-left"
              )}>
                <div className={cn(
                  "p-3 rounded-2xl text-sm",
                  msg.role === 'user' 
                    ? "bg-surface-container-highest text-white rounded-tr-none" 
                    : "bg-surface-container-high/60 text-white/90 rounded-tl-none border border-white/5"
                )}>
                  <div className="markdown-body">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
                
                {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.groundingLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] bg-surface-container-low border border-white/5 px-2 py-1 rounded-full text-white/40 hover:text-primary-container hover:border-primary-container/30 transition-all flex items-center gap-1"
                      >
                        <MapPin className="w-2.5 h-2.5" />
                        {link.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-primary-container/10 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-primary-container animate-spin" />
            </div>
            <div className="bg-surface-container-high/60 p-3 rounded-2xl rounded-tl-none border border-white/5">
              <span className="text-xs text-white/40 italic">Searching real-time data...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-surface-container-high/40 border-t border-white/5">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Find a high-performance gym in NYC..."
            className="w-full bg-surface-container-lowest border border-white/5 rounded-full py-3 px-5 pr-12 text-sm focus:outline-none focus:border-primary-container/50 transition-all placeholder:text-white/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-container text-on-primary-fixed flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[9px] text-center mt-3 text-white/20 uppercase tracking-widest font-bold">
          Powered by Gemini 3.1 Pro & Google Search
        </p>
      </form>
    </div>
  );
}
