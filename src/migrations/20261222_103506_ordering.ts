import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`orders_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`quantity\` numeric NOT NULL,
  	\`name\` text NOT NULL,
  	\`variant\` text,
  	\`choice\` text,
  	\`line_total\` numeric NOT NULL,
  	\`unit_price\` numeric NOT NULL,
  	\`note\` text,
  	\`product_id\` integer,
  	FOREIGN KEY (\`product_id\`) REFERENCES \`menu_items\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`orders\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`orders_items_order_idx\` ON \`orders_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`orders_items_parent_id_idx\` ON \`orders_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`orders_items_product_idx\` ON \`orders_items\` (\`product_id\`);`)
  await db.run(sql`CREATE TABLE \`orders_status_history\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`status\` text NOT NULL,
  	\`at\` text NOT NULL,
  	\`by\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`orders\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`orders_status_history_order_idx\` ON \`orders_status_history\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`orders_status_history_parent_id_idx\` ON \`orders_status_history\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`orders\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order_number\` text,
  	\`fulfillment\` text NOT NULL,
  	\`payment_method\` text DEFAULT 'cash',
  	\`customer_name\` text NOT NULL,
  	\`customer_phone\` text NOT NULL,
  	\`customer_email\` text,
  	\`delivery_address_street\` text,
  	\`delivery_address_zip\` text,
  	\`delivery_address_city\` text,
  	\`delivery_address_details\` text,
  	\`customer_note\` text,
  	\`subtotal\` numeric NOT NULL,
  	\`delivery_fee\` numeric DEFAULT 0,
  	\`total\` numeric NOT NULL,
  	\`status\` text DEFAULT 'new' NOT NULL,
  	\`requested_for\` text,
  	\`estimated_ready_at\` text,
  	\`rejection_reason\` text,
  	\`public_token\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`orders_order_number_idx\` ON \`orders\` (\`order_number\`);`)
  await db.run(sql`CREATE INDEX \`orders_status_idx\` ON \`orders\` (\`status\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`orders_public_token_idx\` ON \`orders\` (\`public_token\`);`)
  await db.run(sql`CREATE INDEX \`orders_updated_at_idx\` ON \`orders\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`orders_created_at_idx\` ON \`orders\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_order_hours_days\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` text NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`order_settings_order_hours\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_order_hours_days_order_idx\` ON \`order_settings_order_hours_days\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_order_hours_days_parent_idx\` ON \`order_settings_order_hours_days\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_order_hours\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`open\` text NOT NULL,
  	\`close\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`order_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_order_hours_order_idx\` ON \`order_settings_order_hours\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_order_hours_parent_id_idx\` ON \`order_settings_order_hours\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_pickup_hours_days\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` text NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`order_settings_pickup_hours\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_pickup_hours_days_order_idx\` ON \`order_settings_pickup_hours_days\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_pickup_hours_days_parent_idx\` ON \`order_settings_pickup_hours_days\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_pickup_hours\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`open\` text NOT NULL,
  	\`close\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`order_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_pickup_hours_order_idx\` ON \`order_settings_pickup_hours\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_pickup_hours_parent_id_idx\` ON \`order_settings_pickup_hours\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_delivery_hours_days\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` text NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`order_settings_delivery_hours\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_hours_days_order_idx\` ON \`order_settings_delivery_hours_days\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_hours_days_parent_idx\` ON \`order_settings_delivery_hours_days\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_delivery_hours\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`open\` text NOT NULL,
  	\`close\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`order_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_hours_order_idx\` ON \`order_settings_delivery_hours\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_hours_parent_id_idx\` ON \`order_settings_delivery_hours\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings_delivery_zones\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`zip\` text NOT NULL,
  	\`area\` text,
  	\`min_order_value\` numeric DEFAULT 15,
  	\`fee\` numeric DEFAULT 0,
  	\`free_delivery_from\` numeric,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`order_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_zones_order_idx\` ON \`order_settings_delivery_zones\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`order_settings_delivery_zones_parent_id_idx\` ON \`order_settings_delivery_zones\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`order_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`enabled\` integer DEFAULT false,
  	\`shop_name\` text,
  	\`notification_email\` text,
  	\`require_email\` integer DEFAULT true,
  	\`send_customer_emails\` integer DEFAULT true,
  	\`slot_interval_minutes\` numeric DEFAULT 15,
  	\`max_items_per_order\` numeric DEFAULT 40,
  	\`checkout_notice\` text,
  	\`pickup_enabled\` integer DEFAULT true,
  	\`pickup_paused\` integer DEFAULT false,
  	\`pickup_lead_time_minutes\` numeric DEFAULT 20 NOT NULL,
  	\`pickup_min_order_value\` numeric DEFAULT 0,
  	\`pickup_instructions\` text,
  	\`delivery_enabled\` integer DEFAULT false,
  	\`delivery_paused\` integer DEFAULT false,
  	\`delivery_lead_time_minutes\` numeric DEFAULT 45 NOT NULL,
  	\`delivery_min_order_value\` numeric DEFAULT 0,
  	\`delivery_instructions\` text,
  	\`order_button_label\` text DEFAULT 'Zahlungspflichtig bestellen' NOT NULL,
  	\`legal_note\` text DEFAULT 'Bezahlt wird bar bei Abholung bzw. Lieferung. Alle Preise inkl. MwSt. Mit der Bestellung werden deine Angaben zur Abwicklung verarbeitet – Details in der Datenschutzerklärung.',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`menu_items\` ADD \`orderable\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`orders_id\` integer REFERENCES orders(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_orders_id_idx\` ON \`payload_locked_documents_rels\` (\`orders_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`orders_items\`;`)
  await db.run(sql`DROP TABLE \`orders_status_history\`;`)
  await db.run(sql`DROP TABLE \`orders\`;`)
  await db.run(sql`DROP TABLE \`order_settings_order_hours_days\`;`)
  await db.run(sql`DROP TABLE \`order_settings_order_hours\`;`)
  await db.run(sql`DROP TABLE \`order_settings_pickup_hours_days\`;`)
  await db.run(sql`DROP TABLE \`order_settings_pickup_hours\`;`)
  await db.run(sql`DROP TABLE \`order_settings_delivery_hours_days\`;`)
  await db.run(sql`DROP TABLE \`order_settings_delivery_hours\`;`)
  await db.run(sql`DROP TABLE \`order_settings_delivery_zones\`;`)
  await db.run(sql`DROP TABLE \`order_settings\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`menu_categories_id\` integer,
  	\`menu_items_id\` integer,
  	\`media_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`menu_categories_id\`) REFERENCES \`menu_categories\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`menu_items_id\`) REFERENCES \`menu_items\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "menu_categories_id", "menu_items_id", "media_id", "users_id") SELECT "id", "order", "parent_id", "path", "menu_categories_id", "menu_items_id", "media_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_menu_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`menu_categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_menu_items_id_idx\` ON \`payload_locked_documents_rels\` (\`menu_items_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`ALTER TABLE \`menu_items\` DROP COLUMN \`orderable\`;`)
}
