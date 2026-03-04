export type ItemStatus = "active" | "inactive" | "pending" | "archived";

export interface FileRecord {
  id: string;
  item_id: string;
  original_name: string;
  key: string;
  url: string;
  mime_type: string;
  size: number;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  status: ItemStatus;
  price: number | null;
  metadata: Record<string, unknown> | null;
  file_count?: number;
  files?: FileRecord[];
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: Pagination;
  message?: string;
}

export interface ItemsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateItemInput {
  name: string;
  description?: string;
  category?: string;
  status?: ItemStatus;
  price?: number | null;
  metadata?: Record<string, unknown> | null;
}

export type UpdateItemInput = Partial<CreateItemInput>;
