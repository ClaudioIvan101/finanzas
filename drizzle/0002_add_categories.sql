CREATE TABLE "categories" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"icon" text,
	CONSTRAINT "categories_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "categories_user_id_name_unique" UNIQUE("user_id","name"),
	CONSTRAINT "category_kind" CHECK ("categories"."kind" in ('expense', 'income', 'both'))
);
