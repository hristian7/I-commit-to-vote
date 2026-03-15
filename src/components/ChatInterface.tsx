'use client';

import { useState, useEffect, useRef } from 'react';
import OptionCard from './OptionCard';

interface Message {
  id: string;
  sender: string;
  content: string;
  options?: { label: string; text: string }[] | null;
  questionNumber: number;
}

interface ChatInterfaceProps {
  token: string;
  stakeholderName: string;
  stakeholderRole: string;
  projectTitle: string;
  projectDescription: string;
  initialMessages: Message[];
  initialStatus: string;
}

export default function ChatInterface({
  token,
  stakeholderName,
  stakeholderRole,
  projectTitle,
  projectDescription,
  initialMessages,
  initialStatus,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(initialStatus === 'completed');
  const [customAnswer, setCustomAnswer] = useState('');
  const [isLastQuestion, setIsLastQuestion] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startInterview = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/interviews/${token}/start`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to start interview');
      const data = await res.json();
      setMessages([data.message]);
    } catch (error) {
      console.error('Error starting interview:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (answer: string) => {
    if (!answer.trim() || loading) return;

    const stakeholderMessage: Message = {
      id: `temp-${Date.now()}`,
      sender: 'stakeholder',
      content: answer,
      questionNumber: messages.length > 0 ? messages[messages.length - 1].questionNumber : 1,
    };

    setMessages((prev) => [...prev, stakeholderMessage]);
    setCustomAnswer('');
    setLoading(true);

    try {
      const res = await fetch(`/api/interviews/${token}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: answer, isLast: isLastQuestion }),
      });

      if (!res.ok) throw new Error('Failed to submit answer');
      const data = await res.json();

      if (data.complete) {
        setComplete(true);
        return;
      }

      setMessages((prev) => [...prev, data.message]);
      setIsLastQuestion(data.isLastQuestion || false);
    } catch (error) {
      console.error('Error submitting answer:', error);
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== stakeholderMessage.id));
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAnswer(customAnswer);
  };

  if (complete) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank you, {stakeholderName}!</h2>
        <p className="text-gray-600 max-w-md mx-auto">
          Your interview is complete. Your input will be combined with other stakeholders&apos; feedback
          to generate a comprehensive Product Requirements Document.
        </p>
      </div>
    );
  }

  const lastAiMessage = [...messages].reverse().find((m) => m.sender === 'ai');
  const currentQuestion = lastAiMessage?.questionNumber || 0;
  const hasAnsweredLast = messages.length > 0 && messages[messages.length - 1].sender === 'stakeholder';

  return (
    <div className="flex flex-col h-full">
      {/* Project context */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-3">
        <h3 className="font-medium text-blue-900 text-sm">{projectTitle}</h3>
        <p className="text-blue-700 text-xs mt-1 line-clamp-2">{projectDescription}</p>
      </div>

      {/* Progress indicator */}
      {currentQuestion > 0 && (
        <div className="px-4 py-2 bg-gray-50 border-b">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Question {currentQuestion} of ~10</span>
            <div className="w-32 bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min((currentQuestion / 10) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Welcome, {stakeholderName}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You&apos;ve been invited to share your perspective as <strong>{stakeholderRole}</strong> for
              the project &quot;{projectTitle}&quot;. This will take about 5-10 minutes.
            </p>
            <button
              onClick={startInterview}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Start Interview
            </button>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'stakeholder' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                msg.sender === 'stakeholder'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="text-sm">{msg.content}</p>
            </div>
          </div>
        ))}

        {/* Option cards for the latest AI question */}
        {lastAiMessage?.options && !hasAnsweredLast && !loading && (
          <div className="space-y-2 ml-2">
            {(lastAiMessage.options as { label: string; text: string }[]).map((option) => (
              <OptionCard
                key={option.label}
                option={option}
                onClick={(text) => submitAnswer(text)}
                disabled={loading}
              />
            ))}

            {/* Custom answer */}
            <form onSubmit={handleCustomSubmit} className="flex gap-2 mt-3">
              <input
                type="text"
                value={customAnswer}
                onChange={(e) => setCustomAnswer(e.target.value)}
                placeholder="Or type your own answer..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !customAnswer.trim()}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </form>
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3 px-5">
              <div className="flex space-x-1.5">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
