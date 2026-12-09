import type { PortfolioInput, PortfolioItem } from '../types/portfolio';
import { MEDIA_BUCKET, supabase } from './supabase';

async function signStoragePaths(paths: string[], optimizeImages = false): Promise<Map<string, string>> {
  const signedUrls = new Map<string, string>();
  if (!supabase || paths.length === 0) return signedUrls;
  const client = supabase;
  await Promise.all(paths.map(async (path) => {
    const response = await client.storage.from(MEDIA_BUCKET).createSignedUrl(
      path,
      60 * 60,
      optimizeImages ? { transform: { width: 1600, quality: 80, resize: 'contain' } } : undefined,
    );
    if (response.error) throw response.error;
    if (!response.data.signedUrl) throw new Error(`Unable to create a signed media URL for ${path}.`);
    signedUrls.set(path, response.data.signedUrl);
  }));
  return signedUrls;
}

export async function listPortfolio(includeDrafts = false): Promise<PortfolioItem[]> {
  if (!supabase) return [];
  let query = supabase.from('portfolio_items').select('*').order('sort_order').order('created_at', { ascending: false });
  if (!includeDrafts) query = query.eq('published', true);
  const { data, error } = await query;
  if (error) throw error;
  const items = (data ?? []) as PortfolioItem[];
  const imagePaths = [...new Set(items
    .map((item) => item.image_path)
    .filter((path): path is string => path !== null && !/^(https?:\/\/|blob:)/i.test(path)))];
  const videoPaths = [...new Set(items.map((item) => item.video_path)
    .filter((path): path is string => path !== null && path !== undefined))];
  const [imageUrls, videoUrls] = await Promise.all([
    signStoragePaths(imagePaths, true),
    signStoragePaths(videoPaths),
  ]);
  return items.map((item) => ({
    ...item,
    image_url: item.image_path
      ? imageUrls.get(item.image_path) || (/^(https?:\/\/|blob:)/i.test(item.image_path) ? item.image_path : null)
      : null,
    video_src: item.video_path ? videoUrls.get(item.video_path) || null : item.video_url,
  }));
}

export async function getImageUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  if (/^(https?:\/\/|blob:)/i.test(path)) return path;
  if (!supabase) return null;
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, 60 * 60, {
    transform: { width: 1600, quality: 80, resize: 'contain' },
  });
  if (error) throw error;
  return data.signedUrl;
}

export async function uploadImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function uploadVideo(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const extension = file.name.split('.').pop()?.toLowerCase() || 'mp4';
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function savePortfolioItem(input: PortfolioInput, id?: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const result = id
    ? await supabase.from('portfolio_items').update({ ...input, updated_at: new Date().toISOString() }).eq('id', id)
    : await supabase.from('portfolio_items').insert(input);
  if (result.error) throw result.error;
}

export async function deletePortfolioItem(item: PortfolioItem): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { error } = await supabase.from('portfolio_items').delete().eq('id', item.id);
  if (error) throw error;
  const mediaPaths = [item.image_path, item.video_path]
    .filter((path): path is string => path !== null && path !== undefined && !/^https?:\/\//i.test(path));
  if (mediaPaths.length) {
    const { error: storageError } = await supabase.storage.from(MEDIA_BUCKET).remove(mediaPaths);
    if (storageError) throw new Error(`Karya terhapus, tetapi file media gagal dibersihkan: ${storageError.message}`);
  }
}
