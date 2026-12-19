import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`site_settings_ticker_messages\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_ticker_messages_order_idx\` ON \`site_settings_ticker_messages\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_ticker_messages_parent_id_idx\` ON \`site_settings_ticker_messages\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`site_settings\` DROP COLUMN \`announcement_active\`;`)
  await db.run(sql`ALTER TABLE \`site_settings\` DROP COLUMN \`announcement_text\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`site_settings_ticker_messages\`;`)
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`announcement_active\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`announcement_text\` text;`)
}
