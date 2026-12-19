import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`menu_items_choices\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`menu_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`menu_items_choices_order_idx\` ON \`menu_items_choices\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`menu_items_choices_parent_id_idx\` ON \`menu_items_choices\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`menu_categories\` ADD \`layout\` text DEFAULT 'list';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`menu_items_choices\`;`)
  await db.run(sql`ALTER TABLE \`menu_categories\` DROP COLUMN \`layout\`;`)
}
