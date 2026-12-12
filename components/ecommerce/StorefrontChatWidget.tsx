'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Minimize2 } from 'lucide-react';

interface ChatMsg {
  id: string;
  sender: 'VISITOR' | 'OWNER' | 'SYSTEM';
  authorName: string;
  text: string;
  createdAt: string;
}

export default function StorefrontChatWidget({
  siteId,
  agentName = 'Conseiller Boutique',
  welcomeMessage = 'Bonjour ! Une question sur nos modèles ou votre commande ? Écrivez-nous ici.',
  isEditor = false
}: {
  siteId: string;
  agentName?: string;
  welcomeMessage?: string;
  isEditor?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [threadId, setThreadId] = useState<string>('');
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [hasIntroduced, setHasIntroduced] = useState(false);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      sender: 'OWNER',
      authorName: agentName,
      text: welcomeMessage,
      createdAt: new Date().toISOString()
    }
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const storageKey = `helpot_chat_thread_${siteId}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.threadId) {
          setThreadId(parsed.threadId);
          setVisitorName(parsed.visitorName || '');
          setVisitorEmail(parsed.visitorEmail || '');
          setHasIntroduced(true);
        }
      }
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    if (!isOpen || !threadId || isEditor || !siteId || siteId.startsWith('tpl-')) return;
    let active = true;

    const poll = async () => {
      try {
        const res = await fetch(`/api/sites/${siteId}/ecommerce`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'chat_poll_visitor', threadId })
        });
        const data = await res.json();
        if (active && data?.thread?.messages) {
          setMessages([
            {
              id: 'welcome',
              sender: 'OWNER',
              authorName: agentName,
              text: welcomeMessage,
              createdAt: data.thread.messages[0]?.createdAt || new Date().toISOString()
            },
            ...data.thread.messages
          ]);
        }
      } catch {}
    };

    poll();
    const timer = setInterval(poll, 6000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isOpen, threadId, siteId, isEditor, agentName, welcomeMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const txt = inputText.trim();
    if (!txt) return;

    const nameVal = visitorName.trim() || 'Visiteur';
    const optimisticMsg: ChatMsg = {
      id: `local-${Date.now()}`,
      sender: 'VISITOR',
      authorName: nameVal,
      text: txt,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText('');
    setHasIntroduced(true);

    if (isEditor || !siteId || siteId.startsWith('tpl-')) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `demo-reply-${Date.now()}`,
            sender: 'OWNER',
            authorName: agentName,
            text: 'Merci pour votre message ! En boutique réelle, vos messages arrivent directement dans l’onglet Chat de l’Espace Propriétaire.',
            createdAt: new Date().toISOString()
          }
        ]);
      }, 600);
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`/api/sites/${siteId}/ecommerce`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat_send_visitor',
          threadId: threadId || undefined,
          visitorName: nameVal,
          visitorEmail: visitorEmail.trim(),
          text: txt
        })
      });
      const json = await res.json();
      if (json?.thread?.id) {
        setThreadId(json.thread.id);
        try {
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              threadId: json.thread.id,
              visitorName: nameVal,
              visitorEmail: visitorEmail.trim()
            })
          );
        } catch {}
      }
    } catch {}
    setSending(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[65] font-sans">
      {isOpen ? (
        <div className="w-[340px] sm:w-[370px] bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[500px]">
          <div className="px-4 py-3.5 bg-[#0B131E] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-[#F28611] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black truncate">{agentName}</div>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>En ligne · Réponse rapide</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white cursor-pointer"
              aria-label="Réduire le chat"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {!hasIntroduced && (
            <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 grid grid-cols-2 gap-2">
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Votre prénom..."
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-[11px] outline-none focus:border-[#F28611]"
              />
              <input
                type="email"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                placeholder="Votre email..."
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-[11px] outline-none focus:border-[#F28611]"
              />
            </div>
          )}

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-stone-50/50 min-h-[220px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'VISITOR' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'VISITOR'
                      ? 'bg-[#0B131E] text-white rounded-br-xs'
                      : 'bg-white border border-stone-200 text-stone-800 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white border-t border-stone-200 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Posez votre question..."
              className="flex-1 px-3 py-2 rounded-full bg-stone-100 border border-stone-200 text-xs outline-none focus:border-[#F28611]"
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()}
              className="w-9 h-9 rounded-full bg-[#F28611] hover:bg-[#d97706] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Envoyer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0B131E] hover:bg-slate-900 text-white shadow-2xl border border-white/15 cursor-pointer transition-transform hover:scale-105"
        >
          <span className="w-8 h-8 rounded-full bg-[#F28611] flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-white" />
          </span>
          <span className="text-xs font-extrabold pr-1">Chat Boutique</span>
        </button>
      )}
    </div>
  );
}
