import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// Staff accounts. There is no public sign-up; accounts are created by the
// staff:create script (see scripts/staff-create.ts).
export const staffUsers = pgTable("staff_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  // Null until the invited person sets a password. Sign-in rejects null.
  passwordHash: text("password_hash"),
  role: varchar("role", { length: 20 }).notNull().default("admin"),
  disabledAt: timestamp("disabled_at", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Server-side sessions. Only a hash of the session token is stored.
export const staffSessions = pgTable(
  "staff_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => staffUsers.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("staff_sessions_user_idx").on(t.userId)]
);

// One-time links that let an invited person choose their password. Only a
// hash of the token is stored. Each link works once and expires after 24 hours.
export const staffInvites = pgTable(
  "staff_invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => staffUsers.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("staff_invites_user_idx").on(t.userId)]
);

export const leadTypeEnum = pgEnum("lead_type", [
  "enquiry",
  "consultation",
  "newsletter",
  "product_notify",
]);

export const leadStatusEnum = pgEnum("lead_status", [
  "new",
  "contacted",
  "qualified",
  "won",
  "closed",
  "not_a_fit",
]);

// Every enquiry, signup and (later) booking lands here.
export const leads = pgTable(
  "leads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: leadTypeEnum("type").notNull(),
    status: leadStatusEnum("status").notNull().default("new"),
    name: varchar("name", { length: 120 }),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 32 }),
    organization: varchar("organization", { length: 160 }),
    sector: varchar("sector", { length: 80 }),
    need: varchar("need", { length: 40 }),
    budgetBand: varchar("budget_band", { length: 40 }),
    message: text("message"),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    bookingId: uuid("booking_id").references((): AnyPgColumn => bookings.id, { onDelete: "set null" }),
    sourcePath: varchar("source_path", { length: 200 }),
    utmSource: varchar("utm_source", { length: 100 }),
    utmMedium: varchar("utm_medium", { length: 100 }),
    utmCampaign: varchar("utm_campaign", { length: 100 }),
    ipHash: varchar("ip_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("leads_status_idx").on(t.status),
    index("leads_created_idx").on(t.createdAt),
  ]
);

export const leadNotes = pgTable("lead_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  leadId: uuid("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").references(() => staffUsers.id, { onDelete: "set null" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Fixed-window counters for throttling public forms and sign-in.
export const rateLimits = pgTable("rate_limits", {
  key: varchar("key", { length: 200 }).primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull().default(0),
});

// Team members shown on the About page. Managed from the back office.
export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  role: varchar("role", { length: 120 }).notNull(),
  bio: text("bio").notNull().default(""),
  photoPath: varchar("photo_path", { length: 200 }),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Articles, news and events shown under /updates. Managed from the back office.
export const updates = pgTable("updates", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  type: varchar("type", { length: 20 }).notNull(), // article | news | event
  title: varchar("title", { length: 160 }).notNull(),
  summary: varchar("summary", { length: 400 }).notNull(),
  body: text("body").notNull().default(""), // paragraphs separated by a blank line
  publishedOn: date("published_on").notNull(), // YYYY-MM-DD, Africa/Nairobi calendar date
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---- In-house booking (plan 7.6) -------------------------------------------

// One row. Times are stored as timestamptz (UTC) and shown in Africa/Nairobi.
// Session types (for example the free consultation and advisory sessions).
// Each has its own length. Managed in the admin, not hard-coded.
export const bookingTypes = pgTable("booking_types", {
  slug: varchar("slug", { length: 40 }).primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  minutes: integer("minutes").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const bookingSettings = pgTable("booking_settings", {
  id: integer("id").primaryKey().default(1),
  bufferMinutes: integer("buffer_minutes").notNull().default(10),
  minNoticeHours: integer("min_notice_hours").notNull().default(24),
  maxDaysAhead: integer("max_days_ahead").notNull().default(60),
  cancelCutoffHours: integer("cancel_cutoff_hours").notNull().default(12),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Weekly opening windows. weekday: 0 = Sunday ... 6 = Saturday (Nairobi time).
// start and end are minutes after midnight, Nairobi time.
export const availabilityRules = pgTable(
  "availability_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weekday: integer("weekday").notNull(),
    startMinute: integer("start_minute").notNull(),
    endMinute: integer("end_minute").notNull(),
  },
  (t) => [index("availability_rules_weekday_idx").on(t.weekday)]
);

// One-off blocked periods: holidays, travel, internal work.
export const availabilityBlocks = pgTable("availability_blocks", {
  id: uuid("id").defaultRandom().primaryKey(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  reason: varchar("reason", { length: 160 }).notNull().default(""),
});

export const bookingStatusEnum = pgEnum("booking_status", [
  "confirmed",
  "cancelled",
  "completed",
  "no_show",
]);

// A booking. The exclusion constraint that stops double-booking is added in
// the migration (see drizzle/0001_*.sql), because Drizzle cannot express it:
//   EXCLUDE USING gist (tstzrange(starts_at, blocked_until) WITH &&)
//   WHERE (status = 'confirmed')
// blocked_until = ends_at + buffer, so the buffer between sessions is enforced too.
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: varchar("reference", { length: 12 }).notNull().unique(),
    status: bookingStatusEnum("status").notNull().default("confirmed"),
    typeSlug: varchar("type_slug", { length: 40 })
      .notNull()
      .default("consultation")
      .references(() => bookingTypes.slug),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    blockedUntil: timestamp("blocked_until", { withTimezone: true }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 32 }),
    organization: varchar("organization", { length: 160 }),
    sector: varchar("sector", { length: 80 }),
    need: varchar("need", { length: 40 }),
    message: text("message"),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    manageTokenHash: varchar("manage_token_hash", { length: 64 }).notNull().unique(),
    rescheduledFromId: uuid("rescheduled_from_id").references((): AnyPgColumn => bookings.id, {
      onDelete: "set null",
    }),
    reminder24hSentAt: timestamp("reminder_24h_sent_at", { withTimezone: true }),
    reminder1hSentAt: timestamp("reminder_1h_sent_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    ipHash: varchar("ip_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("bookings_starts_idx").on(t.startsAt)]
);
