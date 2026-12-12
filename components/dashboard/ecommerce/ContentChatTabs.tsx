'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  Send,
  CheckCircle2,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  FileText,
  ExternalLink,
  Paintbrush,
  Sparkles
} from 'lucide-react';
import { uploadMediaFile } from '@/lib/client-upload';
import {
  getLegalPageTemplates,
  type EcomChatThread,
  type EcomBlogPost
} from '@/lib/ecommerce-suite';

// ============================================================================
// 1. LIVE CHAT INBOX VIEW
// ============================================================================
export function ChatInboxView({
  brandName,
  chatThreads,
  onSaveThreads,
  onRefreshEcommerce
}: {
  brandName: string;
  chatThreads: EcomChatThread[];
  onSaveThreads: (next: EcomChatThread[], msg?: string) => Promise<void>;
  onRefreshEcommerce: () => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string>(chatThreads[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (!selectedId && chatThreads[0]?.id) {
      setSelectedId(chatThreads[0].id);
    }
  }, [chatThreads, selectedId]);

  useEffect(() => {
    const timer = setInterval(() => {
      onRefreshEcommerce();
    }, 8000);
    return () => clearInterval(timer);
  }, [onRefreshEcommerce]);

  const activeThread = chatThreads.find((t) => t.id === selectedId) || chatThreads[0] || null;

  const handleSelectThread = async (t: EcomChatThread) => {
    setSelectedId(t.id);
    if (t.unreadOwner > 0) {
      const next = chatThreads.map((th) => (th.id === t.id ? { ...th, unreadOwner: 0 } : th));
      await onSaveThreads(next);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      sender: 'OWNER' as const,
      authorName: `Équipe ${brandName}`,
      text: replyText.trim(),
      createdAt: new Date().toISOString()
    };
    setReplyText('');
    const next = chatThreads.map((t) =>
      t.id === activeThread.id
        ? { ...t, unreadOwner: 0, updatedAt: msg.createdAt, messages: [...t.messages, msg] }
        : t
    );
    await onSaveThreads(next, 'Réponse envoyée au visiteur');
  };

  const handleToggleResolve = async (t: EcomChatThread) => {
    const nextStatus: 'OPEN' | 'RESOLVED' = t.status === 'RESOLVED' ? 'OPEN' : 'RESOLVED';
    const next = chatThreads.map((th) => (th.id === t.id ? { ...th, status: nextStatus } : th));
    await onSaveThreads(next, nextStatus === 'RESOLVED' ? 'Conversation marquée résolue' : 'Conversation réouverte');
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
      {/* Left Threads */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
            Conversations ({chatThreads.length})
          </span>
          <span className="text-[10px] font-bold text-emerald-600">Widget Boutique Actif</span>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/70">
          {chatThreads.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Aucune conversation visiteur pour le moment.
            </div>
          ) : (
            chatThreads.map((t) => {
              const lastMsg = t.messages[t.messages.length - 1];
              const isSel = activeThread?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectThread(t)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    isSel ? 'bg-white border-l-4 border-[#F28611]' : 'hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900 truncate">{t.visitorName}</span>
                    {t.unreadOwner > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F28611] text-white text-[10px] font-black">
                        {t.unreadOwner}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{t.visitorEmail || 'Visiteur boutique'}</div>
                  <div className="text-xs text-slate-600 line-clamp-1 mt-1">{lastMsg?.text || ''}</div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Active Thread */}
      <div className="lg:col-span-8 flex flex-col">
        {activeThread ? (
          <>
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
              <div>
                <div className="text-sm font-black text-slate-900">{activeThread.visitorName}</div>
                <div className="text-[11px] text-slate-500">{activeThread.visitorEmail || 'En direct depuis la boutique'}</div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleResolve(activeThread)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  activeThread.status === 'RESOLVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{activeThread.status === 'RESOLVED' ? 'Résolue' : 'Marquer résolue'}</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/40 max-h-[380px]">
              {activeThread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'OWNER' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">
                    {m.authorName} • {new Date(m.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === 'OWNER'
                        ? 'bg-[#0B131E] text-white rounded-br-xs'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-2xs'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendReply} className="p-4 bg-white border-t border-slate-200 flex items-center gap-2.5">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Répondre au client en direct..."
                className="flex-1 px-4 py-2.5 rounded-full bg-slate-50 border border-slate-200 text-xs outline-none focus:border-[#F28611]"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="px-5 py-2.5 rounded-full bg-[#F28611] hover:bg-orange-600 disabled:opacity-45 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Envoyer</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400 space-y-2">
            <MessageCircle className="w-10 h-10 text-slate-300" />
            <p className="text-xs">Sélectionnez une conversation pour répondre au client.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. BLOG MANAGER VIEW
// ============================================================================
export function BlogManagerView({
  siteId,
  subdomain,
  blogPosts,
  onSavePosts,
  onTrashPost,
  onToast
}: {
  siteId: string;
  subdomain: string;
  blogPosts: EcomBlogPost[];
  onSavePosts: (next: EcomBlogPost[], msg: string) => Promise<void>;
  onTrashPost: (post: EcomBlogPost) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Guides d’achat',
    excerpt: '',
    content: '',
    coverImage: '/images/fahrrad/slide-1.png',
    author: 'Équipe Atelier',
    status: 'PUBLISHED' as 'PUBLISHED' | 'DRAFT'
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      title: '',
      category: 'Guides d’achat',
      excerpt: '',
      content: '',
      coverImage: '/images/fahrrad/slide-1.png',
      author: 'Équipe Atelier',
      status: 'PUBLISHED'
    });
    setModalOpen(true);
  };

  const openEdit = (p: EcomBlogPost) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      excerpt: p.excerpt,
      content: p.content,
      coverImage: p.coverImage,
      author: p.author,
      status: p.status
    });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(f, { siteId });
      setForm((prev) => ({ ...prev, coverImage: url }));
      onToast('Couverture enregistrée dans Turso Cloud');
    } catch {
      onToast('Erreur upload couverture');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const nowIso = new Date().toISOString();
    const entry: EcomBlogPost = {
      id: editingId || `blog-${Date.now()}`,
      title: form.title.trim(),
      slug: form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      category: form.category.trim() || 'Guides',
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      coverImage: form.coverImage || '/images/fahrrad/slide-1.png',
      author: form.author.trim() || 'Atelier',
      tags: [],
      status: form.status,
      publishedAt: nowIso,
      updatedAt: nowIso
    };
    const next = editingId ? blogPosts.map((p) => (p.id === editingId ? entry : p)) : [entry, ...blogPosts];
    setModalOpen(false);
    await onSavePosts(next, editingId ? 'Article mis à jour' : 'Nouvel article publié');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-3 text-xs">
          <BookOpen className="w-4 h-4 text-[#F28611]" />
          <span className="font-bold text-slate-700">{blogPosts.length} article(s)</span>
          <a
            href={`/sites/${subdomain}?p=blog`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F28611] font-bold hover:underline inline-flex items-center gap-1"
          >
            <span>Voir la page Blog</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <button type="button" onClick={openAdd} className="px-4 py-2 rounded-xl bg-[#F28611] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Nouvel article</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {blogPosts.map((post) => (
          <div key={post.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
            <div className="aspect-[16/9] bg-slate-100 relative">
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
              <span
                className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black ${
                  post.status === 'PUBLISHED' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'
                }`}
              >
                {post.status === 'PUBLISHED' ? 'Publié' : 'Brouillon'}
              </span>
            </div>
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase text-[#F28611]">{post.category}</div>
                <h4 className="text-sm font-black text-slate-900 line-clamp-2 mt-0.5">{post.title}</h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{post.excerpt}</p>
              </div>
              <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => openEdit(post)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => onTrashPost(post)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">{editingId ? 'Modifier l’article' : 'Nouvel article de blog'}</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 overflow-y-auto text-xs">
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
                <img src={form.coverImage} alt="" className="w-20 h-14 rounded-xl object-cover" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{uploading ? 'Import...' : 'Couverture (Turso)'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre de l’article *" className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
              <div className="grid grid-cols-3 gap-2">
                <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Catégorie" className="p-2.5 rounded-xl border border-slate-200" />
                <input type="text" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Auteur" className="p-2.5 rounded-xl border border-slate-200" />
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="p-2.5 rounded-xl border border-slate-200 bg-white">
                  <option value="PUBLISHED">Publié</option>
                  <option value="DRAFT">Brouillon</option>
                </select>
              </div>
              <textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Résumé d’accroche..." className="w-full p-2.5 rounded-xl border border-slate-200" />
              <textarea rows={7} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Contenu de l’article (utilisez ### pour des sous-titres)..." className="w-full p-2.5 rounded-xl border border-slate-200 font-mono" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. STORE PAGES & LEGAL TEMPLATES VIEW
// ============================================================================
export function StorePagesView({
  siteId,
  subdomain,
  companyInfo,
  pages,
  onUpsertLegalPage,
  onDeletePageToTrash
}: {
  siteId: string;
  subdomain: string;
  companyInfo: any;
  pages: any[];
  onUpsertLegalPage: (payload: any) => Promise<void>;
  onDeletePageToTrash: (pageId: string) => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    slug: '',
    title: '',
    eyebrow: 'INFORMATIONS BOUTIQUE',
    updatedLabel: 'Mis à jour en 2026',
    content: '',
    seoTitle: '',
    seoDescription: ''
  });

  const templates = getLegalPageTemplates(companyInfo);

  const openTemplate = (tpl: any) => {
    const existing = pages.find((p) => p.slug === tpl.slug);
    const legalSec = existing?.sections?.find((s: any) => s.type === 'legal_content');
    let parsedSettings: any = {};
    try {
      if (legalSec?.settings_json) parsedSettings = JSON.parse(legalSec.settings_json);
    } catch {}
    setForm({
      slug: tpl.slug,
      title: existing?.title || tpl.title,
      eyebrow: parsedSettings.eyebrow || tpl.eyebrow,
      updatedLabel: parsedSettings.updatedLabel || tpl.updatedLabel,
      content: parsedSettings.content || tpl.content,
      seoTitle: existing?.seo_title || tpl.title,
      seoDescription: existing?.seo_description || ''
    });
    setModalOpen(true);
  };

  const openCustomPage = () => {
    setForm({
      slug: '',
      title: '',
      eyebrow: 'PAGE BOUTIQUE',
      updatedLabel: 'Mis à jour en 2026',
      content: '## Présentation\nRédigez ici le contenu complet de votre page.',
      seoTitle: '',
      seoDescription: ''
    });
    setModalOpen(true);
  };

  const openEditPage = (p: any) => {
    const legalSec = p.sections?.find((s: any) => s.type === 'legal_content');
    let parsedSettings: any = {};
    try {
      if (legalSec?.settings_json) parsedSettings = JSON.parse(legalSec.settings_json);
    } catch {}
    setForm({
      slug: p.slug,
      title: p.title,
      eyebrow: parsedSettings.eyebrow || 'INFORMATIONS BOUTIQUE',
      updatedLabel: parsedSettings.updatedLabel || 'Mis à jour en 2026',
      content: parsedSettings.content || '',
      seoTitle: p.seo_title || p.title,
      seoDescription: p.seo_description || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const finalSlug =
      form.slug.trim() || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    setModalOpen(false);
    await onUpsertLegalPage({ ...form, slug: finalSlug });
  };

  return (
    <div className="space-y-6">
      {/* 1-click Legal & Info Templates Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F28611]" />
              <span>Modèles pré-implémentés de pages légales & boutique (1 clic)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Pré-remplis avec vos coordonnées ({companyInfo?.brandName || 'CYCLE STORE'}). Personnalisez et publiez instantanément.
            </p>
          </div>
          <button type="button" onClick={openCustomPage} className="px-4 py-2 rounded-xl bg-[#0B131E] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4 text-[#F59E0B]" />
            <span>Page personnalisée</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {templates.map((tpl) => {
            const exists = pages.some((p) => p.slug === tpl.slug);
            return (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => openTemplate(tpl)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                  exists
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 hover:border-[#F28611] text-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{tpl.title}</span>
                <span className="text-[10px] opacity-75">{exists ? '(Modifier)' : '(+ Créer)'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Existing Store Pages List */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-left text-slate-500">
              <tr>
                <th className="py-3.5 px-4 font-extrabold">Page</th>
                <th className="py-3.5 px-4 font-extrabold">URL Boutique</th>
                <th className="py-3.5 px-4 font-extrabold">Sections</th>
                <th className="py-3.5 px-4 font-extrabold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((p) => {
                const isLegalEditable = (p.sections || []).some((s: any) => s.type === 'legal_content');
                const liveHref = p.is_home || !p.slug ? `/sites/${subdomain}` : `/sites/${subdomain}?p=${encodeURIComponent(p.slug)}`;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <span className="font-black text-slate-900">{p.title}</span>
                      {p.is_home === 1 && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-orange-100 text-[#F28611] text-[10px] font-black">
                          Accueil
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">/{p.slug || ''}</td>
                    <td className="py-3.5 px-4 text-slate-600">{(p.sections || []).length} bloc(s)</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isLegalEditable && (
                          <button
                            type="button"
                            onClick={() => openEditPage(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Contenu</span>
                          </button>
                        )}
                        <a
                          href={`/editor/${siteId}?pageId=${encodeURIComponent(p.id)}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0B131E] text-white font-bold inline-flex items-center gap-1"
                        >
                          <Paintbrush className="w-3 h-3 text-[#F59E0B]" />
                          <span>Éditer</span>
                        </a>
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Voir en ligne"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        {!p.is_home && (
                          <button
                            type="button"
                            onClick={() => onDeletePageToTrash(p.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            title="Mettre à la corbeille"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 bg-[#0B131E] text-white flex items-center justify-between">
              <span className="text-sm font-black">Éditer / Créer une page boutique</span>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Titre de la page *</label>
                  <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-200 font-bold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Slug URL</label>
                  <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="ex: mentions-legales" className="w-full p-2.5 rounded-xl border border-slate-200 font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} placeholder="Sur-titre" className="p-2.5 rounded-xl border border-slate-200" />
                <input type="text" value={form.updatedLabel} onChange={(e) => setForm({ ...form, updatedLabel: e.target.value })} placeholder="Mention date" className="p-2.5 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contenu (titres ## et listes - pris en charge)</label>
                <textarea rows={9} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full p-3 rounded-xl border border-slate-200 font-mono leading-relaxed" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <input type="text" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="Meta Title SEO" className="p-2.5 rounded-xl border border-slate-200" />
                <input type="text" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="Meta Description SEO" className="p-2.5 rounded-xl border border-slate-200" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold cursor-pointer">Annuler</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#F28611] text-white font-extrabold cursor-pointer">Enregistrer & Publier</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
