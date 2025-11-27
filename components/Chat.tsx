
import React, { useState, useRef, useEffect } from 'react';
import { Chat as GeminiChat } from '@google/genai';
import { startChatSession } from '../services/geminiService';
import { ChatMessage, AppView } from '../types';

// Icons
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import SearchIcon from './icons/SearchIcon';
import SunIcon from './icons/SunIcon';
import BellIcon from './icons/BellIcon';
import SettingsIcon from './icons/SettingsIcon';
import UserIcon from './icons/UserIcon';
import SendIcon from './icons/SendIcon';
import ChatIcon from './icons/ChatIcon';

interface ChatProps {
  onNewNote: () => void;
  onSetView: (view: AppView) => void;
}

const Chat: React.FC<ChatProps> = ({ onNewNote, onSetView }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<GeminiChat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatSessionRef.current = startChatSession();
    setMessages([
      { role: 'model', text: 'Hello! I am SmaRta, your AI assistant. How can I help you today?' }
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    setMessages(prev => [...prev, { role: 'model', text: '' }]);

    try {
      if (chatSessionRef.current) {
        const stream = await chatSessionRef.current.sendMessageStream({ message: currentInput });
        for await (const chunk of stream) {
          const chunkText = chunk.text;
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage) {
                lastMessage.text += chunkText;
            }
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg) {
            lastMsg.text = "Sorry, I encountered an error. Please try again.";
        }
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-hidden relative bg-[#0B1120]">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-blue-500 rounded-lg flex items-center justify-center">
            <ChatIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">AI Chat</h1>
            <p className="text-slate-400">Conversational AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search everything... (Ctrl+K)"
                className="bg-[#192237] border border-slate-700 rounded-lg pl-10 pr-4 py-2 w-64 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            <button className="text-slate-400 hover:text-white"><SunIcon /></button>
            <button className="text-slate-400 hover:text-white relative">
              <BellIcon />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="text-slate-400 hover:text-white"><SettingsIcon /></button>
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center ring-2 ring-green-400">
              <UserIcon className="w-8 h-8 text-white"/>
            </div>
        </div>
      </header>

      {/* Message display area */}
      <div className="flex-1 overflow-y-auto mb-6 pr-4 -mr-4 space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <BrainIcon className="w-6 h-6 text-white" />
              </div>
            )}
            <div className={`max-w-xl p-4 rounded-2xl animate-fade-in-up ${
              msg.role === 'user' 
              ? 'bg-violet-600 text-white rounded-br-none' 
              : 'bg-[#192237] text-slate-300 rounded-bl-none'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              {isLoading && msg.role === 'model' && index === messages.length - 1 && !msg.text && (
                 <div className="flex items-center gap-2 mt-2">
                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                 </div>
              )}
              {isLoading && msg.role === 'model' && index === messages.length - 1 && msg.text && (
                 <span className="inline-block w-1 h-4 bg-slate-400 ml-1 animate-pulse"></span>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input form */}
      <div className="mt-auto flex-shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message to SmaRta..."
            className="w-full bg-[#192237] border border-slate-700 text-white placeholder-slate-500 rounded-lg px-4 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-violet-500 transition duration-300"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-28 right-8 z-50 flex flex-col gap-4">
          <button onClick={() => onSetView('quiz')} className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-600 transition-transform hover:scale-110">
              <BrainIcon className="w-8 h-8"/>
          </button>
           <button onClick={onNewNote} className="w-16 h-16 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center text-white shadow-lg hover:from-pink-600 hover:to-violet-600 transition-transform hover:scale-110">
               <PlusIcon />
           </button>
      </div>
    </div>
  );
};

export default Chat;
