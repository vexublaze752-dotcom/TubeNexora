export interface TitleAnalysis {
  title: string;
  score: number; // 0-100
  ctrPotential: 'High' | 'Medium' | 'Low';
  keywordDensity: 'Optimal' | 'High' | 'Low';
  lengthFeedback: string;
}

export interface SEOResult {
  titles: string[];
  alternativeTitles: string[];
  titleAnalysis: TitleAnalysis[];
  tags: string[];
  hashtags: string[];
  description: string;
}

export interface GenerationRecord extends SEOResult {
  id: string;
  userId: string;
  topic: string;
  isShared?: boolean;
  createdAt: string;
  primaryKeywords?: string;
  targetAudience?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
}

export type Tone = 'professional' | 'casual' | 'enthusiastic' | 'educational' | 'clickbait' | 'witty' | 'motivational' | 'storytelling';
export type Optimization = 'seo' | 'human' | 'balanced';

export interface ThumbnailAnalysis {
  score: number;
  visualClarity: string;
  textReadability: string;
  emotionalHook: string;
  colorContrast: string;
  suggestions: string[];
  overallFeedback: string;
}
