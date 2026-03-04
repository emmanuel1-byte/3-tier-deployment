import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  await knex("files").del();
  await knex("items").del();

  await knex("items").insert([
    {
      name: "Sample Product Alpha",
      description: "A high-quality sample product for demonstration purposes",
      category: "Electronics",
      status: "active",
      price: 299.99,
      metadata: JSON.stringify({ brand: "Acme", weight: "1.2kg" }),
    },
    {
      name: "Sample Product Beta",
      description: "Another demonstration item with different attributes",
      category: "Clothing",
      status: "active",
      price: 49.99,
      metadata: JSON.stringify({ size: "M", color: "blue" }),
    },
    {
      name: "Archived Item",
      description: "This item is no longer active",
      category: "Electronics",
      status: "inactive",
      price: 19.99,
      metadata: null,
    },
  ]);
}
