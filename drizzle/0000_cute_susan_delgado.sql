CREATE TABLE "accounts" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "accounts_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "accounts_user_id_name_unique" UNIQUE("user_id","name")
);
--> statement-breakpoint
CREATE TABLE "budgets" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"month" text NOT NULL,
	"category" text NOT NULL,
	CONSTRAINT "budgets_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "budgets_user_id_month_category_unique" UNIQUE("user_id","month","category"),
	CONSTRAINT "budget_positive" CHECK ("budgets"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"category" text,
	"account" uuid NOT NULL,
	"destination" uuid,
	"date" date NOT NULL,
	CONSTRAINT "entries_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "entry_positive" CHECK ("entries"."amount" > 0),
	CONSTRAINT "entry_kind" CHECK (("entries"."kind" = 'transfer' and "entries"."destination" is not null and "entries"."account" <> "entries"."destination" and "entries"."category" is null)
 or ("entries"."kind" in ('expense','income') and "entries"."destination" is null and "entries"."category" is not null))
);
--> statement-breakpoint
CREATE TABLE "goals" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"name" text NOT NULL,
	"saved" bigint NOT NULL,
	CONSTRAINT "goals_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "goal_amounts" CHECK ("goals"."amount" > 0 and "goals"."saved" >= 0)
);
--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_user_id_account_accounts_user_id_id_fk" FOREIGN KEY ("user_id","account") REFERENCES "public"."accounts"("user_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_user_id_destination_accounts_user_id_id_fk" FOREIGN KEY ("user_id","destination") REFERENCES "public"."accounts"("user_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "entries_by_date" ON "entries" USING btree ("user_id","date");