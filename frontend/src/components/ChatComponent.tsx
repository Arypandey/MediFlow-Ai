import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, Trash2 } from 'lucide-react';
import { chatApi, ChatMessage } from '../api/services';

interface ChatComponentProps {
  context?: 'patient' | 'doctor' | 'receptionist';
}

export const ChatComponent: React.FC<ChatComponentProps> = ({ context = 'doctor' }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    loadChatHistory();
  }, []);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChatHistory = async () => {
    try {
      const res = await chatApi.history({ page: 1, limit: 50 });
      if (res.data?.conversations) {
        const formatted = [...res.data.conversations].reverse().flatMap((conversation) => {
          const timestamp = new Date(conversation.timestamp).toLocaleString();
          return [
            { role: 'user' as const, content: conversation.message, timestamp },
            { role: 'assistant' as const, content: conversation.response, timestamp },
          ];
        });
        setMessages(formatted);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await chatApi.send(input, messages, context);

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: res.data?.reply || 'Sorry, I encountered an error.',
        timestamp: new Date().toLocaleString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);

      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toLocaleString(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear your chat history?')) return;

    try {
      await chatApi.clear();
      setMessages([]);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (suggestion: string) => {
    setInput(suggestion);
  };

  const suggestions = context === 'doctor'
    ? ['Find patient P12345', 'Show patient details for Jane Doe']
    : context === 'receptionist'
      ? ['Find patient P12345', 'Look up patient Jane Doe']
      : ['Show my medical records', 'Show my previous prescriptions', 'Show my appointments'];

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col bg-background rounded-lg border border-border">
      {}
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-primaryText">MediFlow AI Assistant</h2>
            <p className="text-xs text-secondaryText">Powered by Keyword-based AI</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-secondaryText hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Clear History</span>
          </button>
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center space-y-4 text-secondaryText">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
              <Bot className="h-10 w-10 text-blue-600" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-primaryText">Welcome to AI Assistant</h3>
              <p className="text-sm mt-1">How can I help you today?</p>
            </div>

            <div className="w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestion(suggestion)}
                  className="rounded-lg border border-border bg-white p-3 text-sm text-primaryText hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, idx) => (
            <div
              key={idx}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'rounded-br-md bg-blue-600 text-white'
                    : 'rounded-bl-md bg-gray-100 text-primaryText'
                }`}
              >
                {message.role === 'user' && (
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20">
                      <span className="text-xs font-semibold text-blue-400">YOU</span>
                    </div>
                    <span className="text-xs text-blue-200">Today at {message.timestamp?.split(' at ')[1] || ''}</span>
                  </div>
                )}
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.role === 'assistant' && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-secondaryText">
                    <Sparkles className="h-3 w-3" />
                    <span>AI Assistant</span>
                    {message.timestamp && <span>• {message.timestamp.split(' at ')[1] || ''}</span>}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {}
      <div className="border-t border-border p-4">
        <div className="flex items-end gap-2">
          <div className="flex-1 rounded-lg border border-border bg-background focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows={1}
              className="w-full resize-none border-none bg-transparent p-3 text-sm text-primaryText placeholder:text-secondaryText focus:outline-none disabled:opacity-50"
              disabled={loading}
              maxLength={2000}
            />
            <div className="flex items-center justify-between border-t border-border/50 px-3 py-2">
              <span className="text-xs text-secondaryText">
                {input.length}/2000
              </span>
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;
