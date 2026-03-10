// Database types for SnippetVault

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  email?: string;
}

export interface Snippet {
  id: string;
  user_id: string;
  title: string;
  language: string;
  description: string | null;
  code: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  tags?: Tag[];
  profile?: Profile;
}

export interface Tag {
  id: string;
  name: string;
}

export interface SnippetTag {
  snippet_id: string;
  tag_id: string;
}

export interface SnippetShare {
  id: string;
  snippet_id: string;
  shared_with: string;
  created_at: string;
  profile?: Profile;
}

export interface SnippetWithTags extends Snippet {
  tags: Tag[];
}

// Form types
export interface CreateSnippetInput {
  title: string;
  language: string;
  description?: string;
  code: string;
  is_public: boolean;
  tags?: string[];
}

export interface UpdateSnippetInput extends Partial<CreateSnippetInput> {
  id: string;
}

// Auth types
export interface User {
  id: string;
  email: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
}

// API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Filter types
export interface SnippetFilters {
  search: string;
  tags: string[];
  language?: string;
}

// Language options
export const LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'csharp',
  'cpp',
  'go',
  'rust',
  'ruby',
  'php',
  'swift',
  'kotlin',
  'scala',
  'html',
  'css',
  'sql',
  'bash',
  'powershell',
  'json',
  'yaml',
  'xml',
  'markdown',
] as const;

export type Language = typeof LANGUAGES[number];
