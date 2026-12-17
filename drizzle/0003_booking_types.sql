CREATE TABLE "booking_types" (
	"slug" varchar(40) PRIMARY KEY NOT NULL,
	"name" varchar(80) NOT NULL,
	"minutes" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
-- Starting types. Must exist before bookings.type_slug references them.
INSERT INTO "booking_types" ("slug", "name", "minutes", "active", "sort_order") VALUES
  ('consultation', 'Free consultation', 30, true, 1),
  ('advisory', 'Advisory session', 60, true, 2);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "type_slug" varchar(40) DEFAULT 'consultation' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_type_slug_booking_types_slug_fk" FOREIGN KEY ("type_slug") REFERENCES "public"."booking_types"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_settings" DROP COLUMN "slot_minutes";