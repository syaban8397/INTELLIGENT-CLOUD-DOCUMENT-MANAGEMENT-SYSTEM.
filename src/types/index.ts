export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'admin' | 'user';
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  color: string;
  created_at: string;
  updated_at: string;
  document_count?: number;
  documents?: { count: number }[];
}

export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
  children?: Folder[];
  document_count?: number;
  documents?: { count: number }[];
}

export interface Document {
  id: string;
  title: string;
  description: string | null;
  file_path: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  extension: string;
  owner_id: string;
  folder_id: string | null;
  category_id: string;
  current_version: number;
  is_deleted: boolean;
  deleted_at: string | null;
  classification_status: 'pending' | 'processing' | 'completed' | 'failed' | 'skipped';
  classification_result: ClassificationResult | null;
  created_at: string;
  updated_at: string;
  owner?: Profile;
  folder?: Folder;
  category?: Category;
  permissions?: DocumentPermission[];
}

export interface ClassificationResult {
  recommended_category_id: string;
  confidence: number;
  keywords_matched: string[];
}

export interface DocumentVersion {
  id: string;
  document_id: string;
  version_number: number;
  file_path: string;
  file_size: number;
  mime_type: string;
  changed_by: string;
  change_summary: string | null;
  created_at: string;
  changed_by_profile?: Profile;
}

export interface DocumentPermission {
  id: string;
  document_id: string;
  user_id: string;
  permission: 'view' | 'download' | 'edit';
  granted_by: string;
  expires_at: string | null;
  created_at: string;
  user?: Profile;
  granted_by_profile?: Profile;
}

export interface SharedDocument {
  id: string;
  document_id: string;
  shared_by: string;
  shared_with: string;
  permission: 'view' | 'download' | 'edit';
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
  updated_at?: string;
  document?: Document;
  shared_by_profile?: Profile;
  shared_with_profile?: Profile;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user?: Profile;
  profiles?: Profile;
}

export interface StorageStats {
  total_size: number;
  document_count: number;
  by_format: Record<string, { count: number; size: number }>;
  by_category: Record<string, { count: number; size: number }>;
}

export interface DashboardStats {
  total_documents: number;
  total_users: number;
  total_categories: number;
  total_folders: number;
  total_storage: number;
  recent_documents?: Document[];
  recent_activity?: ActivityLog[];
  documents_by_category: { category_name: string; count: number; color: string }[];
  activity_timeline: { date: string; count: number }[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface SearchFilters {
  query?: string;
  category_id?: string;
  folder_id?: string;
  owner_id?: string;
  mime_type?: string;
  date_from?: string;
  date_to?: string;
  sort_by?: 'name' | 'created_at' | 'updated_at' | 'file_size';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export type UserRole = 'admin' | 'user';

export const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'text/plain',
] as const;

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const FILE_EXTENSIONS = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'text/plain': '.txt',
} as const;