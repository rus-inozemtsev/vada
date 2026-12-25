DROP INDEX "bookmarks_user_id_url_idx";--> statement-breakpoint
ALTER TABLE "bookmarks" ADD COLUMN "versions" uuid[] DEFAULT '{}'::uuid[] NOT NULL;--> statement-breakpoint
ALTER TABLE "folders" ADD COLUMN "versions" uuid[] DEFAULT '{}'::uuid[] NOT NULL;--> statement-breakpoint
CREATE INDEX "bookmarks_user_id_url_md5_idx" ON "bookmarks" USING btree ("user_id",md5("url"));