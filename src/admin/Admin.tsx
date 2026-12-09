import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, Camera, Check, Clapperboard, Eye, EyeOff, LogOut, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePortfolio } from '../hooks/usePortfolio';
import { deletePortfolioItem, savePortfolioItem, uploadImage, uploadVideo } from '../services/portfolio';
import { isSupabaseConfigured, MEDIA_BUCKET, supabase } from '../services/supabase';
import type { MediaType, PortfolioInput, PortfolioItem } from '../types/portfolio';
import { CATEGORIES } from '../types/portfolio';
import { Lightbox } from '../components/Lightbox';

interface FormState {
  title: string;
  description: string;
  category: string;
  media_type: MediaType;
  video_url: string;
  captured_on: string;
  year: number;
  featured: boolean;
  published: boolean;
  sort_order: number;
  image_path: string | null;
  image_url: string | null;
  video_path: string | null;
  video_src: string | null;
  file: File | null;
  video_file: File | null;
}

const emptyForm = (type: MediaType = 'photography'): FormState => ({
  title: '', description: '', category: type === 'photography' ? 'Portrait' : 'Cinematic Video',
  media_type: type, video_url: '', captured_on: new Date().toISOString().slice(0, 10),
  year: new Date().getFullYear(), featured: false, published: false, sort_order: 0,
  image_path: null, image_url: null, video_path: null, video_src: null, file: null, video_file: null,
});

function formFromItem(item: PortfolioItem): FormState {
  return {
    ...item, captured_on: item.captured_on || '', video_url: item.video_url || '', image_url: item.image_url || null,
    video_path: item.video_path || null, video_src: item.video_src || null, file: null, video_file: null,
  };
}

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-page">
      <Link to="/" className="back-home"><ArrowLeft size={15} /> Back to the portfolio</Link>
      <div className="login-card">
        <span className="eyebrow">PRIVATE STUDIO</span>
        <h1>Good to see<br /><em>you again.</em></h1>
        <p>Sign in to manage your portfolio.</p>
        {!isSupabaseConfigured && <div className="notice notice--error">Supabase belum dikonfigurasi. Tambahkan environment variables sebelum login.</div>}
        <form onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <div className="notice notice--error">{error}</div>}
          <button className="button button--light login-submit" disabled={!isSupabaseConfigured || busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowUpRight size={16} /></button>
        </form>
        <span className="login-footnote">OWNER ACCESS ONLY · PUBLIC SIGN-UP DISABLED</span>
      </div>
    </section>
  );
}

export function Admin() {
  const { session, isAdmin, loading: authLoading } = useAuth();
  const { items, loading: itemsLoading, error, refresh } = usePortfolio(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [preview, setPreview] = useState<PortfolioItem | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [videoFilePreviewUrl, setVideoFilePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!form?.file) {
      setFilePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(form.file);
    setFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [form?.file]);

  useEffect(() => {
    if (!form?.video_file) {
      setVideoFilePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(form.video_file);
    setVideoFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [form?.video_file]);

  useEffect(() => {
    if (session && isAdmin) void refresh();
  }, [session?.access_token, isAdmin, refresh]);

  if (authLoading) return <div className="loading-state admin-loading"><span className="loader" /> Verifying owner access</div>;
  if (!session) return <AdminLogin />;
  if (!isAdmin) {
    return (
      <section className="login-page"><div className="login-card">
        <span className="eyebrow">ACCESS RESTRICTED</span><h1>This space is<br /><em>for the owner.</em></h1>
        <p>Your account is signed in, but it does not have the owner role.</p>
        {notice && <div className="notice notice--error">{notice}</div>}
        <button className="button button--light login-submit" onClick={() => void signOut()}>Sign out <LogOut size={15} /></button>
      </div></section>
    );
  }

  const photos = items.filter((item) => item.media_type === 'photography').length;
  const films = items.filter((item) => item.media_type === 'videography').length;
  const categories = new Set(items.map((item) => item.category)).size;

  async function signOut() {
    if (!supabase) return;
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) setNotice(signOutError.message);
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : 'Unable to sign out.');
    }
  }

  function startCreate(type: MediaType) {
    setEditing(null);
    setForm(emptyForm(type));
    setNotice('');
    setFormError('');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    if (form.media_type === 'videography' && !form.video_url.trim() && !form.video_path && !form.video_file) {
      setFormError('Add a video link or upload an MP4, WebM, or MOV video.');
      return;
    }
    setBusy(true);
    setNotice('');
    setFormError('');
    const uploadedPaths: string[] = [];
    try {
      const uploadedImagePath = form.file ? await uploadImage(form.file) : null;
      if (uploadedImagePath) uploadedPaths.push(uploadedImagePath);
      const uploadedVideoPath = form.media_type === 'videography' && form.video_file ? await uploadVideo(form.video_file) : null;
      if (uploadedVideoPath) uploadedPaths.push(uploadedVideoPath);
      const payload: PortfolioInput = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        media_type: form.media_type,
        image_path: uploadedImagePath || form.image_path,
        video_url: form.media_type === 'videography' && !uploadedVideoPath && form.video_url.trim() ? form.video_url.trim() : null,
        video_path: form.media_type === 'videography'
          ? uploadedVideoPath || (form.video_url.trim() ? null : form.video_path)
          : null,
        captured_on: form.captured_on || null,
        year: Number(form.year),
        featured: form.featured,
        published: form.published,
        sort_order: Number(form.sort_order),
      };
      const previousItem = editing ? items.find((item) => item.id === editing) : undefined;
      await savePortfolioItem(payload, editing || undefined);
      let cleanupWarning = '';
      const obsoletePaths = previousItem
        ? [previousItem.image_path !== payload.image_path ? previousItem.image_path : null,
            previousItem.video_path !== payload.video_path ? previousItem.video_path || null : null]
          .filter((path): path is string => path !== null && !/^https?:\/\//i.test(path))
        : [];
      if (obsoletePaths.length && supabase) {
        try {
          const { error: cleanupError } = await supabase.storage.from(MEDIA_BUCKET).remove(obsoletePaths);
          if (cleanupError) cleanupWarning = `Saved, but previous media could not be cleaned up: ${cleanupError.message}`;
        } catch (cleanupReason) {
          const message = cleanupReason instanceof Error ? cleanupReason.message : 'unknown cleanup error';
          cleanupWarning = `Saved, but previous media could not be cleaned up: ${message}`;
        }
      }
      setForm(null);
      setEditing(null);
      setNotice(cleanupWarning || 'Changes saved successfully.');
      await refresh();
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Unable to save this work.';
      if (uploadedPaths.length && supabase) {
        try {
          const { error: cleanupError } = await supabase.storage.from(MEDIA_BUCKET).remove(uploadedPaths);
          setFormError(cleanupError ? `${message} Media cleanup also failed: ${cleanupError.message}` : message);
        } catch (cleanupReason) {
          const cleanupMessage = cleanupReason instanceof Error ? cleanupReason.message : 'unknown cleanup error';
          setFormError(`${message} Media cleanup also failed: ${cleanupMessage}`);
        }
      } else {
        setFormError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: PortfolioItem) {
    if (!window.confirm(`Permanently delete "${item.title}"?`)) return;
    setNotice('');
    try {
      await deletePortfolioItem(item);
      setNotice('Work deleted.');
      await refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : 'Unable to delete this work.');
      await refresh();
    }
  }

  const previewItem = form ? {
    id: editing || 'preview',
    title: form.title || 'Untitled story',
    description: form.description,
    category: form.category,
    media_type: form.media_type,
    image_path: filePreviewUrl || form.image_path,
    image_url: filePreviewUrl || form.image_url,
    video_url: form.media_type === 'videography' && !form.video_file ? form.video_url || null : null,
    video_path: form.media_type === 'videography' ? videoFilePreviewUrl || form.video_path : null,
    video_src: form.media_type === 'videography'
      ? videoFilePreviewUrl || (form.video_url.trim() ? form.video_url.trim() : form.video_src)
      : null,
    captured_on: form.captured_on || null,
    year: Number(form.year) || new Date().getFullYear(),
    featured: form.featured,
    published: form.published,
    sort_order: Number(form.sort_order) || 0,
    created_at: '',
    updated_at: '',
  } satisfies PortfolioItem : null;

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link to="/" className="admin-brand"><span className="brand-monogram">G.</span><span>STUDIO <i>MANAGER</i></span></Link>
        <div><Link to="/" className="view-site-link">View site <ArrowUpRight size={14} /></Link><button className="sign-out" onClick={() => void signOut()}><LogOut size={15} /> Sign out</button></div>
      </header>
      <div className="admin-main">
        <div className="admin-welcome">
          <div><span className="eyebrow">YOUR CREATIVE SPACE</span><h1>Good morning, <em>{session.user.email?.split('@')[0] || 'Gustha'}.</em></h1><p>Manage your stories, all in one place.</p></div>
          <span className="admin-date">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span>
        </div>
        {notice && <div className={`notice ${/fail|unable|gagal|error|could not/i.test(notice) ? 'notice--error' : 'notice--success'}`}>{notice}</div>}
        {error && <div className="notice notice--error">{error}</div>}
        <div className="admin-stats">
          <article><span>TOTAL STORIES</span><strong>{items.length.toString().padStart(2, '0')}</strong><small>Published &amp; draft</small></article>
          <article><span>PHOTOGRAPHY</span><strong>{photos.toString().padStart(2, '0')}</strong><small>Still images</small></article>
          <article><span>FILM &amp; VIDEO</span><strong>{films.toString().padStart(2, '0')}</strong><small>Moving stories</small></article>
          <article><span>CATEGORIES</span><strong>{categories.toString().padStart(2, '0')}</strong><small>In your collection</small></article>
        </div>
        <section className="admin-content">
          <div className="admin-section-heading"><div><span className="eyebrow">THE COLLECTION</span><h2>Your stories</h2></div>
            <div className="admin-actions">
              <button onClick={() => startCreate('photography')}><Plus size={15} /> Add photography</button>
              <button className="admin-action-outline" onClick={() => startCreate('videography')}><Plus size={15} /> Add film</button>
            </div>
          </div>
          {itemsLoading ? <div className="loading-state"><span className="loader" /> Loading your stories</div> : items.length === 0 ? (
            <div className="admin-empty"><Camera size={28} /><h3>Your next story starts here.</h3><p>Add your first photograph or film to build your collection.</p></div>
          ) : (
            <div className="admin-table">
              {items.map((item) => (
                <article className="admin-row" key={item.id}>
                  <div className="admin-row-thumb">
                    {item.image_url ? <img src={item.image_url} alt="" /> : <span>{item.media_type === 'photography' ? <Camera size={18} /> : <Clapperboard size={18} />}</span>}
                  </div>
                  <div className="admin-row-title"><h3>{item.title}</h3><span>{item.category} · {item.year}</span></div>
                  <span className={`publish-status ${item.published ? 'publish-status--live' : ''}`}>{item.published ? <><Eye size={13} /> Published</> : <><EyeOff size={13} /> Draft</>}</span>
                  {item.featured && <span className="featured-status">FEATURED</span>}
                  <span className="order-status">ORDER {item.sort_order}</span>
                  <div className="admin-row-actions">
                    <button onClick={() => { setEditing(item.id); setForm(formFromItem(item)); setNotice(''); setFormError(''); }} aria-label={`Edit ${item.title}`}><Pencil size={15} /></button>
                    <button onClick={() => void remove(item)} aria-label={`Delete ${item.title}`}><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {form && (
        <div className="editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setForm(null); }}>
          <section className="editor-panel" role="dialog" aria-modal="true" aria-label={editing ? 'Edit work' : 'Add work'}>
            <header className="editor-header"><div><span className="eyebrow">{editing ? 'REFINE THE STORY' : 'ADD TO YOUR COLLECTION'}</span><h2>{editing ? 'Edit work' : form.media_type === 'photography' ? 'New photography' : 'New film'}</h2></div>
              <button onClick={() => setForm(null)} disabled={busy} aria-label="Close editor"><X size={20} /></button>
            </header>
            <form className="editor-form" onSubmit={(event) => void submit(event)}>
              <div className="editor-type"><button type="button" className={form.media_type === 'photography' ? 'selected' : ''} onClick={() => setForm({ ...form, media_type: 'photography', category: CATEGORIES.includes(form.category as typeof CATEGORIES[number]) && form.category !== 'Cinematic Video' && form.category !== 'Personal Projects' ? form.category : 'Portrait', video_url: '', video_path: null, video_src: null, video_file: null })}><Camera size={16} /> Photography</button>
                <button type="button" className={form.media_type === 'videography' ? 'selected' : ''} onClick={() => setForm({ ...form, media_type: 'videography', category: form.category === 'Cinematic Video' ? form.category : 'Cinematic Video' })}><Clapperboard size={16} /> Film</button></div>
              <label>Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="A name for this story" required /></label>
              <label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="A few words about the story" rows={3} /></label>
              <div className="editor-two-col">
                <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label>Year<input type="number" min="1900" max="2100" value={form.year} onChange={(event) => setForm({ ...form, year: Number(event.target.value) })} required /></label>
              </div>
              {form.media_type === 'videography' && <>
                <label>Video link (YouTube, Vimeo or direct URL)<input type="url" value={form.video_url} onChange={(event) => setForm({ ...form, video_url: event.target.value })} placeholder="https://youtube.com/watch?v=…" /></label>
                <label className="file-drop">
                  <Clapperboard size={19} /><span>{form.video_file ? form.video_file.name : 'Or upload a video file'}</span>
                  <small>MP4, WebM or MOV · max 50 MB</small>
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    if (file && file.size > 50 * 1024 * 1024) { setFormError('Video must be 50 MB or smaller.'); event.target.value = ''; return; }
                    setFormError('');
                    setForm({ ...form, video_file: file });
                  }} />
                </label>
              </>}
              <label className="file-drop">
                <Upload size={19} /><span>{form.file ? form.file.name : form.media_type === 'photography' ? 'Choose a photograph' : 'Choose a film poster image'}</span>
                <small>JPG, PNG, WebP or AVIF · max 50 MB</small>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" required={!form.image_path} onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  if (file && file.size > 50 * 1024 * 1024) { setFormError('Image must be 50 MB or smaller.'); event.target.value = ''; return; }
                  setForm({ ...form, file });
                }} />
              </label>
              {formError && <div className="notice notice--error">{formError}</div>}
              {form.media_type === 'photography' && <label>Capture date<input type="date" value={form.captured_on} onChange={(event) => setForm({ ...form, captured_on: event.target.value })} /></label>}
              <label>Display order <input type="number" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })} /><small>Lower numbers appear first.</small></label>
              <div className="editor-toggles">
                <label><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured on home</label>
                <label><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Publish to portfolio</label>
              </div>
              {filePreviewUrl && <div className="file-preview"><img src={filePreviewUrl} alt="Selected media preview" /></div>}
              <div className="editor-buttons">
                <button type="button" className="editor-preview" onClick={() => setPreview(previewItem)} disabled={!previewItem?.title || (!previewItem.image_path && !previewItem.video_url && !previewItem.video_path)}><Eye size={15} /> Preview</button>
                <button type="submit" className="button button--light" disabled={busy}>{busy ? 'Saving…' : <>{editing ? 'Save changes' : 'Save story'} <Save size={15} /></>}</button>
              </div>
              <p className="editor-secure"><Check size={13} /> Changes are secured by Supabase owner permissions.</p>
            </form>
          </section>
        </div>
      )}
      {preview && <Lightbox item={preview} onClose={() => setPreview(null)} />}
    </main>
  );
}
