"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Paperclip,
  Trash2,
  ExternalLink,
  FileText,
  Image,
  File,
} from "lucide-react";
import { filesApi } from "@/lib/api";
import { Item, FileRecord } from "@/types";
import { formatBytes, formatDate, formatCurrency, STATUS_STYLES } from "@/lib/utils";
import { Badge, Button, Spinner } from "@/components/ui";
import { FileUpload } from "./FileUpload";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) return <Image className="w-4 h-4 text-blue-500" />;
  if (mimeType === "application/pdf") return <FileText className="w-4 h-4 text-red-500" />;
  return <File className="w-4 h-4 text-gray-500" />;
}

interface ItemDetailProps {
  item: Item;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ItemDetail({ item, onClose, onEdit, onDelete }: ItemDetailProps) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [deleteFileId, setDeleteFileId] = useState<string | null>(null);

  const { data: filesData, isLoading: filesLoading } = useQuery({
    queryKey: ["files", item.id],
    queryFn: () => filesApi.getByItemId(item.id),
  });

  const uploadMutation = useMutation({
    mutationFn: ({
      files,
      onProgress,
    }: {
      files: File[];
      onProgress: (pct: number) => void;
    }) => filesApi.upload(item.id, files, onProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["files", item.id] });
      qc.invalidateQueries({ queryKey: ["items"] });
      toast("Files uploaded successfully", "success");
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const deleteFileMutation = useMutation({
    mutationFn: (fileId: string) => filesApi.delete(item.id, fileId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["files", item.id] });
      qc.invalidateQueries({ queryKey: ["items"] });
      toast("File deleted", "success");
      setDeleteFileId(null);
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const files = filesData?.data || [];

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white shadow-2xl overflow-y-auto animate-slide-up flex flex-col">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-gray-900 truncate max-w-xs">{item.name}</h2>
            <Badge className={cn("capitalize", STATUS_STYLES[item.status])}>
              {item.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={onEdit}>
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={onDelete}>
              Delete
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 px-6 py-5 space-y-6">
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Details</h3>
            <dl className="grid grid-cols-2 gap-3">
              {item.category && (
                <div>
                  <dt className="text-xs text-gray-400">Category</dt>
                  <dd className="text-sm font-medium text-gray-800 mt-0.5">{item.category}</dd>
                </div>
              )}
              {item.price !== null && (
                <div>
                  <dt className="text-xs text-gray-400">Price</dt>
                  <dd className="text-sm font-medium text-gray-800 mt-0.5">
                    {formatCurrency(item.price)}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-gray-400">Created</dt>
                <dd className="text-sm font-medium text-gray-800 mt-0.5">
                  {formatDate(item.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Updated</dt>
                <dd className="text-sm font-medium text-gray-800 mt-0.5">
                  {formatDate(item.updated_at)}
                </dd>
              </div>
            </dl>
            {item.description && (
              <div>
                <dt className="text-xs text-gray-400">Description</dt>
                <dd className="text-sm text-gray-700 mt-1 leading-relaxed">{item.description}</dd>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-gray-400" />
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Files ({files.length})
              </h3>
            </div>

            <FileUpload
              onUpload={(files, onProgress) =>
                uploadMutation.mutateAsync({ files, onProgress })
              }
              loading={uploadMutation.isPending}
            />

            {filesLoading ? (
              <div className="flex justify-center py-4">
                <Spinner className="w-5 h-5" />
              </div>
            ) : files.length > 0 ? (
              <div className="space-y-2">
                {files.map((file: FileRecord) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 group"
                  >
                    <FileIcon mimeType={file.mime_type} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {file.original_name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatBytes(file.size)} · {formatDate(file.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => setDeleteFileId(file.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">No files attached yet</p>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteFileId}
        onClose={() => setDeleteFileId(null)}
        onConfirm={() => deleteFileId && deleteFileMutation.mutate(deleteFileId)}
        title="Delete File"
        message="Are you sure you want to delete this file? This action cannot be undone."
        loading={deleteFileMutation.isPending}
      />
    </div>
  );
}
