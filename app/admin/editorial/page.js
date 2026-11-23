'use client';

import { useState } from 'react';
import { Lock, Plus, Save, Trash2, Download, FileText, Globe, CheckCircle2 } from 'lucide-react';

export default function UnitecEditorialAdminPage() {
  const [pin, setPin] = useState('');
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('blogs');
  const [blogs, setBlogs] = useState([]);
  const [seo, setSeo] = useState({});
  const [githubConnected, setGithubConnected] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/editorial', {
      headers: { 'x-editorial-pin': pin },
    });
    if (!res.ok) {
      setAuthError('Clave editorial incorrecta.');
      return;
    }
    const payload = await res.json();
    setBlogs(payload.blogs || []);
    setSeo(payload.seoOverrides || {});
    setGithubConnected(Boolean(payload.githubConnected));
    if (payload.blogs?.[0]) setSelectedSlug(payload.blogs[0].slug);
    setAuthed(true);
  };

  const currentBlog = blogs.find((b) => b.slug === selectedSlug) || null;

  const updateCurrentBlog = (field, value) => {
    setBlogs((prev) =>
      prev.map((b) => (b.slug === selectedSlug ? { ...b, [field]: value } : b))
    );
  };

  const addNewBlog = () => {
    const slug = `nuevo-articulo-${Date.now().toString(36)}`;
    const newItem = {
      id: Date.now(),
      slug,
      title: 'Nuevo artículo de UNITEC USA Design',
      metaTitle: 'Nuevo artículo | UNITEC USA Design',
      metaDescription: 'Descripción SEO de 140-155 caracteres.',
      date: new Date().toISOString().slice(0, 10),
      author: 'UNITEC USA Design',
      category: 'Diseño interior',
      image: '/raster/blog/lamina-marmol-pvc-portada-unitec.webp',
      excerpt: 'Resumen corto del artículo para tarjetas y motores de búsqueda.',
      content: '<h2>Subtítulo principal</h2><p>Escribe aquí el contenido del artículo...</p>',
      faqs: [],
    };
    setBlogs((prev) => [newItem, ...prev]);
    setSelectedSlug(slug);
  };

  const deleteCurrentBlog = () => {
    if (!currentBlog) return;
    const next = blogs.filter((b) => b.slug !== currentBlog.slug);
    setBlogs(next);
    setSelectedSlug(next[0]?.slug || '');
  };

  const saveData = async (type, data) => {
    setSaving(true);
    setNotice('');
    try {
      const res = await fetch('/api/admin/editorial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-editorial-pin': pin,
        },
        body: JSON.stringify({ type, data }),
      });
      const out = await res.json();
      setNotice(out.message || out.error || 'Guardado.');
    } finally {
      setSaving(false);
    }
  };

  const downloadJson = (filename, obj) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authed) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1B3A4B] text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Panel Editorial · UNITEC</h1>
              <p className="text-xs text-slate-500">Blog y Metadatos SEO (unitecusadesign.com)</p>
            </div>
          </div>
          <input
            type="password"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Ingresa la clave editorial"
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1B3A4B]"
          />
          {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#1B3A4B] hover:bg-[#144552] text-white font-bold text-sm cursor-pointer"
          >
            Ingresar al Panel
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#1B3A4B] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-sky-300 font-bold">UNITEC USA Design · CMS Editorial</p>
            <h1 className="text-2xl font-bold mt-1">Gestión de Blog y SEO</h1>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className={`px-3 py-1 rounded-full font-bold ${githubConnected ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'}`}>
              {githubConnected ? 'Auto-publicación GitHub activa' : 'Modo Exportación / Local'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTab('blogs')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
              tab === 'blogs' ? 'bg-[#1B3A4B] text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Artículos del Blog ({blogs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('seo')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
              tab === 'seo' ? 'bg-[#1B3A4B] text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Títulos y Meta Descripciones SEO</span>
          </button>
        </div>

        {notice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {tab === 'blogs' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <button
                type="button"
                onClick={addNewBlog}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Artículo</span>
              </button>
              <div className="space-y-2 max-h-[540px] overflow-y-auto">
                {blogs.map((b) => (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => setSelectedSlug(b.slug)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
                      selectedSlug === b.slug
                        ? 'bg-sky-50 border-sky-500 text-slate-900 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <p className="line-clamp-2">{b.title}</p>
                    <span className="text-[10px] text-slate-400">{b.date} · {b.category}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              {currentBlog ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="text-xs font-bold text-slate-600">
                      Título del artículo
                      <input
                        value={currentBlog.title || ''}
                        onChange={(e) => updateCurrentBlog('title', e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-normal"
                      />
                    </label>
                    <label className="text-xs font-bold text-slate-600">
                      Slug URL (sin espacios)
                      <input
                        value={currentBlog.slug || ''}
                        onChange={(e) => {
                          const v = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
                          updateCurrentBlog('slug', v);
                          setSelectedSlug(v);
                        }}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono font-normal"
                      />
                    </label>
                    <label className="text-xs font-bold text-slate-600">
                      Categoría
                      <input
                        value={currentBlog.category || ''}
                        onChange={(e) => updateCurrentBlog('category', e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-normal"
                      />
                    </label>
                    <label className="text-xs font-bold text-slate-600">
                      Imagen de portada (ruta o URL)
                      <input
                        value={currentBlog.image || ''}
                        onChange={(e) => updateCurrentBlog('image', e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-normal"
                      />
                    </label>
                  </div>
                  <label className="block text-xs font-bold text-slate-600">
                    Resumen / Meta Descripción SEO
                    <textarea
                      rows={2}
                      value={currentBlog.excerpt || ''}
                      onChange={(e) => updateCurrentBlog('excerpt', e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-normal"
                    />
                  </label>
                  <label className="block text-xs font-bold text-slate-600">
                    Contenido HTML (con H2/H3/párrafos)
                    <textarea
                      rows={10}
                      value={currentBlog.content || ''}
                      onChange={(e) => updateCurrentBlog('content', e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-normal"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={deleteCurrentBlog}
                      className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadJson('blogs_es.json', blogs)}
                        className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Descargar JSON</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveData('blogs', blogs)}
                        className="px-5 py-2 rounded-xl bg-[#1B3A4B] hover:bg-[#144552] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Save className="w-4 h-4" />
                        <span>{saving ? 'Publicando...' : 'Publicar Cambios'}</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            {['/', '/colecciones/', '/blog/', '/contacto/', '/nosotros/'].map((routeKey) => {
              const entry = seo[routeKey] || { title_es: '', title_en: '', description_es: '', description_en: '' };
              const setField = (f, val) =>
                setSeo((prev) => ({ ...prev, [routeKey]: { ...entry, [f]: val } }));
              return (
                <div key={routeKey} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <p className="font-mono text-xs font-bold text-[#1B3A4B]">Ruta: {routeKey}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Título SEO (Español)"
                      value={entry.title_es || ''}
                      onChange={(e) => setField('title_es', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <input
                      placeholder="SEO Title (English)"
                      value={entry.title_en || ''}
                      onChange={(e) => setField('title_en', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="Meta descripción (Español)"
                      value={entry.description_es || ''}
                      onChange={(e) => setField('description_es', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="Meta Description (English)"
                      value={entry.description_en || ''}
                      onChange={(e) => setField('description_en', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>
              );
            })}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => downloadJson('seo_overrides.json', seo)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar JSON</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveData('seo', seo)}
                className="px-5 py-2 rounded-xl bg-[#1B3A4B] hover:bg-[#144552] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Guardando...' : 'Guardar SEO'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
