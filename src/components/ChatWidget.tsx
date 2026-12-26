import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { ChatMessage, LanguageCode, StudentProfile } from '../types/scholarship.ts';

interface ChatWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => Promise<void>;
  isLoading: boolean;
  studentProfile: StudentProfile | null;
  selectedScholarshipName?: string;
  initialPrompt?: string;
  onConsumeInitialPrompt?: () => void;
  labels: {
    title: string;
    placeholder: string;
    clearChat: string;
  };
}

const SUGGESTED_QUESTIONS: Record<LanguageCode, string[]> = {
  en: [
    'Which scholarships match my profile?',
    'What documents do I need for AICTE Pragati?',
    'Can two siblings apply for the same scholarship?',
    'How do I check NSP application status?',
  ],
  ta: [
    'என் தகுதிக்கு ஏற்ற உதவித்தொகைகள் எவை?',
    'AICTE Pragati-க்கு என்ன ஆவணங்கள் தேவை?',
    'இரண்டு சகோதரிகள் ஒரே உதவித்தொகை பெறலாமா?',
  ],
  hi: [
    'मेरी प्रोफ़ाइल के लिए कौन सी छात्रवृत्ति उपलब्ध है?',
    'AICTE Pragati के लिए कौन से दस्तावेज़ चाहिए?',
    'क्या एक परिवार से दो भाई-बहन आवेदन कर सकते हैं?',
  ],
  te: [
    'నా ప్రొఫైల్‌కు సరిపోయే స్కాలర్‌షిప్‌లు ఏవి?',
    'ఆదాయ ధృవీకరణ పత్రం ఎందుకు అవసరం?',
  ],
  ml: [
    'എന്റെ പ്രൊഫൈലിന് അനുയോജ്യമായ സ്കോളർഷിപ്പുകൾ ഏവ?',
    'രണ്ട് സഹോദരങ്ങൾക്ക് ഒരേ സ്കോളർഷിപ്പ് ലഭിക്കുമോ?',
  ],
  kn: [
    'ನನ್ನ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಯಾವುವು?',
    'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಅವಶ್ಯಕತೆ ಏನು?',
  ],
};

export function ChatWidget({
  isOpen,
  onToggle,
  language,
  onChangeLanguage,
  messages,
  onSendMessage,
  onClearChat,
  isLoading,
  studentProfile,
  selectedScholarshipName,
  initialPrompt,
  onConsumeInitialPrompt,
  labels,
}: ChatWidgetProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialPrompt) {
      setInput(initialPrompt);
      onConsumeInitialPrompt?.();
    }
  }, [isOpen, initialPrompt, onConsumeInitialPrompt]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const handleSubmit = async (e?: React.FormEvent, textOverride?: string) => {
    e?.preventDefault();
    const content = (textOverride ?? input).trim();
    if (!content || isLoading) return;
    setInput('');
    await onSendMessage(content);
  };

  const suggestions = SUGGESTED_QUESTIONS[language] || SUGGESTED_QUESTIONS.en;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label={labels.title}
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-[400px] h-[540px] max-h-[75vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-blue-600 text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold truncate">{labels.title}</h3>
                <p className="text-[11px] text-blue-100 truncate">
                  {selectedScholarshipName
                    ? `Context: ${selectedScholarshipName}`
                    : studentProfile?.state
                    ? `Context: ${studentProfile.state}${studentProfile.educationLevel ? ` · ${studentProfile.educationLevel}` : ''}`
                    : 'Verified Indian scholarship guide'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                aria-label="Chat language"
                className="bg-white/15 text-white text-xs rounded-md px-2 py-1 border border-white/25 focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="text-slate-900 bg-white">
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onClearChat}
                  title={labels.clearChat}
                  aria-label={labels.clearChat}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-950/60">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  Ask me about eligibility, income limits, certificates, deadlines, multiple scholarship rules, or official application portals in 6 Indian languages.
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Suggested questions
                  </p>
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSubmit(undefined, q)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : msg.error
                        ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-bl-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                        {msg.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  Checking verified scholarship guidelines...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={labels.placeholder}
              disabled={isLoading}
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-label={isOpen ? 'Close Scholarship AI Assistant' : 'Open Scholarship AI Assistant'}
        className="w-13 h-13 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>
    </div>
  );
}
