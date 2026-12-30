ALTER TABLE "telegram_links" DROP CONSTRAINT "telegram_links_chat_id_unique";--> statement-breakpoint
ALTER TABLE "telegram_links" DROP CONSTRAINT "telegram_links_pkey";--> statement-breakpoint
ALTER TABLE "telegram_updates" DROP CONSTRAINT "telegram_updates_pkey";--> statement-breakpoint
ALTER TABLE "telegram_links" ADD COLUMN "bot_key" text DEFAULT 'official' NOT NULL;--> statement-breakpoint
ALTER TABLE "telegram_links" ADD COLUMN "bot_username" text;--> statement-breakpoint
ALTER TABLE "telegram_links" ADD COLUMN "secret_hash" text;--> statement-breakpoint
ALTER TABLE "telegram_updates" ADD COLUMN "bot_key" text DEFAULT 'official' NOT NULL;--> statement-breakpoint
ALTER TABLE "telegram_links" ADD CONSTRAINT "telegram_links_user_id_bot_key_pk" PRIMARY KEY("user_id","bot_key");--> statement-breakpoint
ALTER TABLE "telegram_updates" ADD CONSTRAINT "telegram_updates_bot_key_update_id_pk" PRIMARY KEY("bot_key","update_id");--> statement-breakpoint
CREATE UNIQUE INDEX "telegram_personal_owner" ON "telegram_links" USING btree ("user_id") WHERE "telegram_links"."bot_key" <> 'official';--> statement-breakpoint
CREATE UNIQUE INDEX "telegram_personal_bot" ON "telegram_links" USING btree ("bot_key") WHERE "telegram_links"."bot_key" <> 'official';--> statement-breakpoint
ALTER TABLE "telegram_links" ADD CONSTRAINT "telegram_links_bot_key_chat_id_unique" UNIQUE("bot_key","chat_id");--> statement-breakpoint
ALTER TABLE "telegram_links" ADD CONSTRAINT "telegram_bot_identity" CHECK (
    ("telegram_links"."bot_key" = 'official' and "telegram_links"."bot_username" is null and "telegram_links"."secret_hash" is null)
    or ("telegram_links"."bot_key" <> 'official' and "telegram_links"."bot_username" is not null and "telegram_links"."secret_hash" is not null)
  );
