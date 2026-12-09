export type MediaType = 'photography' | 'videography';

export const CATEGORIES = [
  'Event Documentation',
  'Wedding',
  'Portrait',
  'Graduation',
  'Sports Photography',
  'Commercial',
  'Cinematic Video',
  'Personal Projects',
] as const;

export type PortfolioCategory = (typeof CATEGORIES)[number];

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  media_type: MediaType;
  image_path: string | null;
  image_url?: string | null;
  video_url: string | null;
  video_path?: string | null;
  video_src?: string | null;
  captured_on: string | null;
  year: number;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type PortfolioInput = Omit<PortfolioItem, 'id' | 'created_at' | 'updated_at'>;
