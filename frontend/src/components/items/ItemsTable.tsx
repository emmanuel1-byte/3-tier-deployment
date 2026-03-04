"use client";

import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Paperclip,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { Item } from "@/types";
import { cn, formatCurrency, formatDate, STATUS_STYLES } from "@/lib/utils";
import { Badge, Spinner } from "@/components/ui";

type SortField = "name" | "price" | "created_at" | "updated_at" | "category" | "status";
type SortOrder = "asc" | "desc";

interface ItemsTableProps {
  items: Item[];
  loading?: boolean;
  sortBy?: SortField;
  sortOrder?: SortOrder;
  onSort: (field: SortField) => void;
  onView: (item: Item) => void;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}

function SortIcon({
  field,
  sortBy,
  sortOrder,
}: {
  field: string;
  sortBy?: string;
  sortOrder?: string;
}) {
  if (sortBy !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" />;
  if (sortOrder === "asc") return <ChevronUp className="w-3.5 h-3.5 text-brand-500" />;
  return <ChevronDown className="w-3.5 h-3.5 text-brand-500" />;
}

const COLUMNS: { key: SortField; label: string; sortable?: boolean }[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "category", label: "Category", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "price", label: "Price", sortable: true },
  { key: "created_at", label: "Created", sortable: true },
];

export function ItemsTable({
  items,
  loading,
  sortBy,
  sortOrder,
  onSort,
  onView,
  onEdit,
  onDelete,
}: ItemsTableProps) {
  if (loading && !items.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner className="w-7 h-7" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <Paperclip className="w-7 h-7 text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-600">No items found</p>
        <p className="text-xs text-gray-400 mt-1">Try adjusting your filters or create a new item</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            {COLUMNS.map((col) => (
              <th key={col.key} className="text-left px-4 py-3">
                {col.sortable ? (
                  <button
                    onClick={() => onSort(col.key)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-800 transition-colors"
                  >
                    {col.label}
                    <SortIcon field={col.key} sortBy={sortBy} sortOrder={sortOrder} />
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {col.label}
                  </span>
                )}
              </th>
            ))}
            <th className="text-left px-4 py-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Files
              </span>
            </th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {items.map((item) => (
            <tr
              key={item.id}
              className={cn("group hover:bg-gray-50/70 transition-colors", loading && "opacity-60")}
            >
              <td className="px-4 py-3.5">
                <p className="font-medium text-gray-900">{item.name}</p>
                {item.description && (
                  <p className="text-xs text-gray-400 mt-0.5 truncate max-w-48">
                    {item.description}
                  </p>
                )}
              </td>
              <td className="px-4 py-3.5 text-gray-600">
                {item.category || <span className="text-gray-300">—</span>}
              </td>
              <td className="px-4 py-3.5">
                <Badge className={cn("capitalize", STATUS_STYLES[item.status])}>
                  {item.status}
                </Badge>
              </td>
              <td className="px-4 py-3.5 text-gray-700 font-medium">
                {formatCurrency(item.price)}
              </td>
              <td className="px-4 py-3.5 text-gray-400 text-xs whitespace-nowrap">
                {formatDate(item.created_at)}
              </td>
              <td className="px-4 py-3.5">
                {(item.file_count ?? 0) > 0 ? (
                  <div className="flex items-center gap-1 text-brand-600">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{item.file_count}</span>
                  </div>
                ) : (
                  <span className="text-gray-300 text-xs">—</span>
                )}
              </td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                  <button
                    onClick={() => onView(item)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                    title="View"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onEdit(item)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(item)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
