CREATE TABLE "telegram_links" (
	"user_id" text PRIMARY KEY NOT NULL,
	"chat_id" bigint,
	"token_hash" text,
	"expires_at" timestamp with time zone,
	"last_message_id" bigint DEFAULT 0 NOT NULL,
	"pending" jsonb,
	CONSTRAINT "telegram_links_chat_id_unique" UNIQUE("chat_id"),
	CONSTRAINT "telegram_links_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "telegram_link_state" CHECK (
    ("telegram_links"."chat_id" is null and "telegram_links"."token_hash" is not null and "telegram_links"."expires_at" is not null and "telegram_links"."pending" is null)
    or ("telegram_links"."chat_id" is not null and "telegram_links"."token_hash" is null and "telegram_links"."expires_at" is null)
  )
);
--> statement-breakpoint
CREATE TABLE "telegram_updates" (
	"update_id" bigint PRIMARY KEY NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
