import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - phone-based authentication for Kenyan market
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phone: text("phone").notNull().unique(),
  password: text("password").notNull(),
  username: text("username").notNull(),
  email: text("email"),
  avatar: text("avatar"),
  role: text("role").notNull().default("user"), // user, admin
  walletBalance: integer("wallet_balance").notNull().default(0),
  pendingWinnings: integer("pending_winnings").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
  // Gaming IDs
  pubgId: text("pubg_id"),
  fifaId: text("fifa_id"),
  codId: text("cod_id"),
  freeFireId: text("free_fire_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  phone: true,
  password: true,
  username: true,
  email: true,
}).extend({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Tournaments table
export const tournaments = pgTable("tournaments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  game: text("game").notNull(), // PUBG, FIFA, COD, Free Fire
  description: text("description"),
  rules: text("rules"),
  bannerImage: text("banner_image"),
  entryFee: integer("entry_fee").notNull(),
  prizePool: integer("prize_pool").notNull(),
  firstPrize: integer("first_prize"),
  secondPrize: integer("second_prize"),
  thirdPrize: integer("third_prize"),
  maxParticipants: integer("max_participants").notNull(),
  currentParticipants: integer("current_participants").notNull().default(0),
  format: text("format").notNull().default("single_elimination"), // single_elimination, double_elimination, round_robin
  status: text("status").notNull().default("upcoming"), // upcoming, live, registration_closed, completed, cancelled
  whatsappGroupLink: text("whatsapp_group_link"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  registrationDeadline: timestamp("registration_deadline"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTournamentSchema = createInsertSchema(tournaments).omit({
  id: true,
  currentParticipants: true,
  createdAt: true,
});

export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type Tournament = typeof tournaments.$inferSelect;

// Registrations table
export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  userId: varchar("user_id").notNull(),
  teamName: text("team_name"),
  status: text("status").notNull().default("pending_payment"), // pending_payment, payment_submitted, verified, rejected, cancelled
  joinCode: text("join_code"),
  whatsappInviteSent: boolean("whatsapp_invite_sent").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRegistrationSchema = createInsertSchema(registrations).omit({
  id: true,
  status: true,
  joinCode: true,
  whatsappInviteSent: true,
  createdAt: true,
});

export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrations.$inferSelect;

// Payments table - M-Pesa verification
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  registrationId: varchar("registration_id").notNull(),
  userId: varchar("user_id").notNull(),
  tournamentId: varchar("tournament_id").notNull(),
  amount: integer("amount").notNull(),
  mpesaCode: text("mpesa_code"),
  screenshotUrl: text("screenshot_url"),
  phoneUsed: text("phone_used"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  verifiedBy: varchar("verified_by"),
  verifiedAt: timestamp("verified_at"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  status: true,
  verifiedBy: true,
  verifiedAt: true,
  rejectionReason: true,
  createdAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Matches table - for bracket system
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  round: integer("round").notNull(),
  matchNumber: integer("match_number").notNull(),
  player1Id: varchar("player1_id"),
  player2Id: varchar("player2_id"),
  player1Score: integer("player1_score"),
  player2Score: integer("player2_score"),
  winnerId: varchar("winner_id"),
  status: text("status").notNull().default("pending"), // pending, in_progress, completed
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  nextMatchId: varchar("next_match_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  player1Score: true,
  player2Score: true,
  winnerId: true,
  status: true,
  completedAt: true,
  createdAt: true,
});

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

// Marketplace listings
export const marketplaceListings = pgTable("marketplace_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  game: text("game").notNull(),
  category: text("category").notNull(), // account, item, service
  price: integer("price").notNull(),
  images: text("images").array(),
  contactWhatsapp: text("contact_whatsapp"),
  status: text("status").notNull().default("active"), // active, sold, inactive
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMarketplaceListingSchema = createInsertSchema(marketplaceListings).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type InsertMarketplaceListing = z.infer<typeof insertMarketplaceListingSchema>;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;

// Support tickets
export const supportTickets = pgTable("support_tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subject: text("subject").notNull(),
  category: text("category").notNull(), // payment, tournament, account, other
  message: text("message").notNull(),
  status: text("status").notNull().default("open"), // open, in_progress, resolved, closed
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  adminResponse: text("admin_response"),
  respondedBy: varchar("responded_by"),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  status: true,
  priority: true,
  adminResponse: true,
  respondedBy: true,
  respondedAt: true,
  createdAt: true,
});

export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // payment_approved, payment_rejected, tournament_reminder, match_scheduled, prize_won
  title: text("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Winners/Leaderboard
export const winners = pgTable("winners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  userId: varchar("user_id").notNull(),
  position: integer("position").notNull(), // 1, 2, 3
  prizeAmount: integer("prize_amount").notNull(),
  isPaid: boolean("is_paid").notNull().default(false),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWinnerSchema = createInsertSchema(winners).omit({
  id: true,
  isPaid: true,
  paidAt: true,
  createdAt: true,
});

export type InsertWinner = z.infer<typeof insertWinnerSchema>;
export type Winner = typeof winners.$inferSelect;

// Login schema for auth
export const loginSchema = z.object({
  phone: z.string().min(10, "Phone number required"),
  password: z.string().min(1, "Password required"),
});

export type LoginCredentials = z.infer<typeof loginSchema>;

// Payment submission schema
export const paymentSubmissionSchema = z.object({
  tournamentId: z.string(),
  mpesaCode: z.string().optional(),
  screenshotUrl: z.string().optional(),
  phoneUsed: z.string().optional(),
  teamName: z.string().optional(),
}).refine(data => data.mpesaCode || data.screenshotUrl, {
  message: "Either M-Pesa code or screenshot is required",
});

export type PaymentSubmission = z.infer<typeof paymentSubmissionSchema>;

// Match result submission schema
export const matchResultSchema = z.object({
  matchId: z.string(),
  player1Score: z.number().min(0),
  player2Score: z.number().min(0),
  winnerId: z.string(),
});

export type MatchResult = z.infer<typeof matchResultSchema>;
