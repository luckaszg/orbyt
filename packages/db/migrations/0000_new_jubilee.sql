CREATE TYPE "public"."decision_value" AS ENUM('accepted', 'skipped');--> statement-breakpoint
CREATE TABLE "decision" (
	"news_item_id" text PRIMARY KEY NOT NULL,
	"value" "decision_value" NOT NULL,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news_item" (
	"id" text PRIMARY KEY NOT NULL,
	"topic_id" uuid NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"url" text NOT NULL,
	"source" text NOT NULL,
	"published_at" timestamp with time zone NOT NULL,
	"fetched_for" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "topic" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"key" text NOT NULL,
	"followed_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "topic_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "unlock_session" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "decision" ADD CONSTRAINT "decision_news_item_id_news_item_id_fk" FOREIGN KEY ("news_item_id") REFERENCES "public"."news_item"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "news_item" ADD CONSTRAINT "news_item_topic_id_topic_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topic"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "news_item_topic_day_idx" ON "news_item" USING btree ("topic_id","fetched_for");