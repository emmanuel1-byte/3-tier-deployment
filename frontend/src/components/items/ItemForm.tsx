"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input, Textarea, Select, Button } from "@/components/ui";
import { Item } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().max(5000).optional(),
  category: z.string().max(100).optional(),
  status: z.enum(["active", "inactive", "pending", "archived"]),
  price: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : null))
    .refine((v) => v === null || (!isNaN(v) && v >= 0), "Price must be positive"),
});

export type ItemFormValues = z.infer<typeof schema>;

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
  { value: "archived", label: "Archived" },
];

interface ItemFormProps {
  defaultValues?: Partial<Item>;
  onSubmit: (values: ItemFormValues) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  submitLabel?: string;
}

export function ItemForm({
  defaultValues,
  onSubmit,
  onCancel,
  loading,
  submitLabel = "Save",
}: ItemFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name || "",
      description: defaultValues?.description || "",
      category: defaultValues?.category || "",
      status: defaultValues?.status || "active",
      price: defaultValues?.price?.toString() || "",
    } as unknown as ItemFormValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Name"
        id="name"
        placeholder="Enter item name"
        error={errors.name?.message}
        {...register("name")}
      />
      <Textarea
        label="Description"
        id="description"
        placeholder="Enter a description (optional)"
        rows={3}
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Category"
          id="category"
          placeholder="e.g. Electronics"
          error={errors.category?.message}
          {...register("category")}
        />
        <Input
          label="Price"
          id="price"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.price?.message as string}
          {...register("price")}
        />
      </div>
      <Select
        label="Status"
        id="status"
        options={STATUS_OPTIONS}
        error={errors.status?.message}
        {...register("status")}
      />
      <div className="flex items-center gap-3 justify-end pt-2">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
