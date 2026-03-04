import apiClient from "./apiClient";
import {
  Item,
  ApiResponse,
  ItemsQueryParams,
  CreateItemInput,
  UpdateItemInput,
  FileRecord,
} from "@/types";

export const itemsApi = {
  getAll: async (params: ItemsQueryParams = {}): Promise<ApiResponse<Item[]>> => {
    const { data } = await apiClient.get("/items", { params });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Item>> => {
    const { data } = await apiClient.get(`/items/${id}`);
    return data;
  },

  create: async (payload: CreateItemInput): Promise<ApiResponse<Item>> => {
    const { data } = await apiClient.post("/items", payload);
    return data;
  },

  update: async (id: string, payload: UpdateItemInput): Promise<ApiResponse<Item>> => {
    const { data } = await apiClient.put(`/items/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.delete(`/items/${id}`);
    return data;
  },

  getCategories: async (): Promise<ApiResponse<string[]>> => {
    const { data } = await apiClient.get("/items/categories");
    return data;
  },
};

export const filesApi = {
  getByItemId: async (itemId: string): Promise<ApiResponse<FileRecord[]>> => {
    const { data } = await apiClient.get(`/items/${itemId}/files`);
    return data;
  },

  upload: async (
    itemId: string,
    files: File[],
    onProgress?: (percent: number) => void
  ): Promise<ApiResponse<FileRecord[]>> => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    const { data } = await apiClient.post(`/items/${itemId}/files`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    });
    return data;
  },

  delete: async (itemId: string, fileId: string): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.delete(`/items/${itemId}/files/${fileId}`);
    return data;
  },
};
