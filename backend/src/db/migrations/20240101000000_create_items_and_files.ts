import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("items", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name", 255).notNullable();
    table.text("description").nullable();
    table.string("category", 100).nullable();
    table.string("status", 50).notNullable().defaultTo("active");
    table.decimal("price", 10, 2).nullable();
    table.jsonb("metadata").nullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable("files", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("item_id").notNullable().references("id").inTable("items").onDelete("CASCADE");
    table.string("original_name", 255).notNullable();
    table.string("key", 512).notNullable();
    table.string("url", 1024).notNullable();
    table.string("mime_type", 100).notNullable();
    table.bigInteger("size").notNullable();
    table.timestamps(true, true);
  });

  await knex.raw(`
    CREATE INDEX idx_items_status ON items(status);
    CREATE INDEX idx_items_category ON items(category);
    CREATE INDEX idx_files_item_id ON files(item_id);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("files");
  await knex.schema.dropTableIfExists("items");
}
