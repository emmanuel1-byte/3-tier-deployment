"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, RefreshCw, Database } from "lucide-react";
import { itemsApi } from "@/lib/api";
import { Item, ItemsQueryParams } from "@/types";
import { ItemsTable } from "@/components/items/ItemsTable";
import { ItemDetail } from "@/components/items/ItemDetail";
import { ItemForm, ItemFormValues } from "@/components/items/ItemForm";
import { Pagination } from "@/components/items/Pagination";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button, Input, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";

type SortField = "name" | "price" | "created_at" | "updated_at" | "category" | "status";

const STATUS_FILTER_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
  { value: "archived", label: "Archived" },
];

const LIMIT_OPTIONS = [
  { value: "10", label: "10 per page" },
  { value: "25", label: "25 per page" },
  { value: "50", label: "50 per page" },
];

export default function ItemsPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [params, setParams] = useState<ItemsQueryParams>({
    page: 1,
    limit: 10,
    sortBy: "created_at",
    sortOrder: "desc",
  });

  const [searchInput, setSearchInput] = useState("");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [deleteItem, setDeleteItem] = useState<Item | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["items", params],
    queryFn: () => itemsApi.getAll(params),
    placeholderData: (prev) => prev,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: itemsApi.getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: itemsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      setShowCreate(false);
      toast("Item created successfully", "success");
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ItemFormValues> }) =>
      itemsApi.update(id, data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      if (selectedItem?.id === res.data.id) setSelectedItem(res.data);
      setEditItem(null);
      toast("Item updated successfully", "success");
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: itemsApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      if (selectedItem?.id === deleteItem?.id) setSelectedItem(null);
      setDeleteItem(null);
      toast("Item deleted successfully", "success");
    },
    onError: (err: Error) => toast(err.message, "error"),
  });

  const handleSearch = useCallback(() => {
    setParams((p) => ({ ...p, page: 1, search: searchInput || undefined }));
  }, [searchInput]);

  const handleSort = (field: SortField) => {
    setParams((p) => ({
      ...p,
      sortBy: field,
      sortOrder: p.sortBy === field && p.sortOrder === "asc" ? "desc" : "asc",
    }));
  };

  const categoryOptions =
    categoriesData?.data?.map((c) => ({ value: c, label: c })) || [];

  const items = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Database className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Item Manager</h1>
                <p className="text-xs text-gray-400">Manage your inventory</p>
              </div>
            </div>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4" />
              New Item
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2 flex-1">
            <Input
              placeholder="Search items..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="max-w-sm"
            />
            <Button variant="secondary" onClick={handleSearch}>
              <Search className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters((v) => !v)}
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => qc.invalidateQueries({ queryKey: ["items"] })}
              disabled={isFetching}
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            </Button>
            <Select
              options={LIMIT_OPTIONS}
              value={params.limit?.toString()}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  page: 1,
                  limit: parseInt(e.target.value),
                }))
              }
              className="w-36"
            />
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 p-4 bg-white rounded-xl border border-gray-100 animate-slide-down">
            <Select
              placeholder="All statuses"
              options={STATUS_FILTER_OPTIONS}
              value={params.status || ""}
              onChange={(e) =>
                setParams((p) => ({ ...p, page: 1, status: e.target.value || undefined }))
              }
              className="w-44"
            />
            <Select
              placeholder="All categories"
              options={categoryOptions}
              value={params.category || ""}
              onChange={(e) =>
                setParams((p) => ({ ...p, page: 1, category: e.target.value || undefined }))
              }
              className="w-44"
            />
            {(params.status || params.category || params.search) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setParams({ page: 1, limit: params.limit, sortBy: "created_at", sortOrder: "desc" });
                  setSearchInput("");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}

        {error ? (
          <div className="text-center py-16">
            <p className="text-sm text-red-600">Failed to load items. Check your API connection.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                {pagination ? (
                  <>
                    <span className="text-brand-600 font-semibold">{pagination.total}</span> items total
                  </>
                ) : (
                  "Items"
                )}
              </p>
              {isFetching && !isLoading && <Spinner className="w-4 h-4" />}
            </div>

            <div className="p-5">
              <ItemsTable
                items={items}
                loading={isLoading}
                sortBy={params.sortBy as SortField}
                sortOrder={params.sortOrder}
                onSort={handleSort}
                onView={setSelectedItem}
                onEdit={setEditItem}
                onDelete={setDeleteItem}
              />
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="px-5 pb-5">
                <Pagination
                  pagination={pagination}
                  onPageChange={(p) => setParams((prev) => ({ ...prev, page: p }))}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {selectedItem && (
        <ItemDetail
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onEdit={() => {
            setEditItem(selectedItem);
            setSelectedItem(null);
          }}
          onDelete={() => {
            setDeleteItem(selectedItem);
            setSelectedItem(null);
          }}
        />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Item">
        <ItemForm
          onSubmit={async (values) => {
            await createMutation.mutateAsync(values as never);
          }}
          onCancel={() => setShowCreate(false)}
          loading={createMutation.isPending}
          submitLabel="Create Item"
        />
      </Modal>

      <Modal
        open={!!editItem}
        onClose={() => setEditItem(null)}
        title="Edit Item"
      >
        {editItem && (
          <ItemForm
            defaultValues={editItem}
            onSubmit={async (values) => {
              await updateMutation.mutateAsync({ id: editItem.id, data: values as never });
            }}
            onCancel={() => setEditItem(null)}
            loading={updateMutation.isPending}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteItem?.name}"? This will also delete all attached files and cannot be undone.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
