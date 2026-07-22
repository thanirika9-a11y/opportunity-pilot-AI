import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, FileText, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MOCK_SUGGESTIONS = [
  "Can you review my resume?",
  "Find me remote React internships",
  "How can I improve my profile score?",
  "What skills are needed for frontend roles?"
];

const ChatAssistant = () => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      sender: 'bot', 
      text: `Hi ${userProfile?.fullName.split(' ')[0]}! I'm your OpportunityPilot AI Assistant. I can help you find opportunities, review your resume, and give career advice. How can I help you today?` 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text = inputValue) => {
    if (!text.trim()) return;

    // Add user message
    const newUserMsg = { id: Date.now(), sender: 'user', text };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, newUserMsg] })
      });
      
      const data = await response.json();
      
      const aiResponse = {
        id: Date.now() + 1,
        text: data.text || "I'm having trouble connecting to my brain right now. Try again?",
        sender: 'bot',
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error(error);
      const aiResponse = {
        id: Date.now() + 1,
        text: "Error connecting to AI Server. Is it running on port 5000?",
        sender: 'bot',
      };
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
      
      {/* Header */}
      <div className="bg-slate-900 px-6 py-4 flex items-center justify-between z-10 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-violet-600 opacity-20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="flex items-center space-x-3 relative z-10">
          <div className="w-10 h-10 bg-gradient-to-tr from-violet-500 to-indigo-500 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">OpportunityPilot AI</h2>
            <p className="text-violet-200 text-xs flex items-center">
              <span className="w-2 h-2 bg-emerald-400 rounded-full mr-1.5 animate-pulse"></span>
              Online & Ready
            </p>
          </div>
        </div>
        <div className="relative z-10">
           <Sparkles className="w-6 h-6 text-violet-400" />
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 relative">
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} relative z-10`}>
            <div className={`flex max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.sender === 'user' ? 'bg-violet-100 ml-3' : 'bg-slate-200 mr-3'}`}>
                {msg.sender === 'user' ? <User className="w-5 h-5 text-violet-700" /> : <Bot className="w-5 h-5 text-slate-700" />}
              </div>
              
              <div className={`p-4 rounded-2xl text-sm shadow-sm ${
                msg.sender === 'user' 
                  ? 'bg-violet-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start relative z-10">
            <div className="flex max-w-[80%] flex-row">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 mr-3 flex items-center justify-center">
                <Bot className="w-5 h-5 text-slate-700" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-100 rounded-tl-none flex items-center space-x-1.5 h-12 shadow-sm">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-4 sm:p-6 border-t border-slate-200 z-10 relative">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {MOCK_SUGGESTIONS.map((suggestion, idx) => (
              <button 
                key={idx}
                onClick={() => handleSend(suggestion)}
                className="text-xs bg-slate-100 hover:bg-violet-50 text-slate-600 hover:text-violet-700 border border-slate-200 hover:border-violet-200 rounded-full px-3 py-1.5 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-center bg-slate-100 rounded-xl p-1 shadow-inner border border-slate-200"
        >
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask AI for opportunities, resume tips..." 
            className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none text-slate-700 placeholder:text-slate-500"
          />
          <button 
            type="submit" 
            disabled={!inputValue.trim() || isTyping}
            className="w-10 h-10 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center transition-colors shadow-sm ml-2 mr-1"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>
      
    </div>
  );
};

export default ChatAssistant;
