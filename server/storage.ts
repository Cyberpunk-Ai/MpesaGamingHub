import {
  type User, type InsertUser,
  type Tournament, type InsertTournament,
  type Registration, type InsertRegistration,
  type Payment, type InsertPayment,
  type Match, type InsertMatch,
  type MarketplaceListing, type InsertMarketplaceListing,
  type SupportTicket, type InsertSupportTicket,
  type Notification, type InsertNotification,
  type Winner, type InsertWinner,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  getTournaments(): Promise<Tournament[]>;
  getTournament(id: string): Promise<Tournament | undefined>;
  getTournamentBySlug(slug: string): Promise<Tournament | undefined>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, data: Partial<Tournament>): Promise<Tournament | undefined>;
  deleteTournament(id: string): Promise<boolean>;

  getRegistrations(): Promise<Registration[]>;
  getRegistrationsByUser(userId: string): Promise<Registration[]>;
  getRegistrationsByTournament(tournamentId: string): Promise<Registration[]>;
  getRegistration(id: string): Promise<Registration | undefined>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  updateRegistration(id: string, data: Partial<Registration>): Promise<Registration | undefined>;

  getPayments(): Promise<Payment[]>;
  getPaymentsByStatus(status: string): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByRegistration(registrationId: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, data: Partial<Payment>): Promise<Payment | undefined>;

  getMatches(tournamentId: string): Promise<Match[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, data: Partial<Match>): Promise<Match | undefined>;

  getMarketplaceListings(): Promise<MarketplaceListing[]>;
  getMarketplaceListing(id: string): Promise<MarketplaceListing | undefined>;
  createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing>;
  updateMarketplaceListing(id: string, data: Partial<MarketplaceListing>): Promise<MarketplaceListing | undefined>;

  getSupportTickets(): Promise<SupportTicket[]>;
  getSupportTicketsByUser(userId: string): Promise<SupportTicket[]>;
  getSupportTicket(id: string): Promise<SupportTicket | undefined>;
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket | undefined>;

  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<Notification | undefined>;

  getWinners(): Promise<Winner[]>;
  getRecentWinners(limit: number): Promise<Winner[]>;
  createWinner(winner: InsertWinner): Promise<Winner>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tournaments: Map<string, Tournament>;
  private registrations: Map<string, Registration>;
  private payments: Map<string, Payment>;
  private matches: Map<string, Match>;
  private marketplaceListings: Map<string, MarketplaceListing>;
  private supportTickets: Map<string, SupportTicket>;
  private notifications: Map<string, Notification>;
  private winners: Map<string, Winner>;

  constructor() {
    this.users = new Map();
    this.tournaments = new Map();
    this.registrations = new Map();
    this.payments = new Map();
    this.matches = new Map();
    this.marketplaceListings = new Map();
    this.supportTickets = new Map();
    this.notifications = new Map();
    this.winners = new Map();
    
    this.seedData();
  }

  private seedData() {
    const adminUser: User = {
      id: "admin-1",
      phone: "0704208394",
      password: "admin123",
      username: "GameFlex_Admin",
      email: "admin@gameflex.co.ke",
      role: "admin",
      walletBalance: 0,
      pendingWinnings: 0,
      totalEarnings: 0,
      avatar: null,
      pubgId: null,
      fifaId: null,
      codId: null,
      freeFireId: null,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    const demoUser: User = {
      id: "user-1",
      phone: "0712345678",
      password: "demo123",
      username: "ProGamer254",
      email: "demo@example.com",
      role: "user",
      walletBalance: 500,
      pendingWinnings: 1500,
      totalEarnings: 25000,
      avatar: null,
      pubgId: "5847391827",
      fifaId: null,
      codId: null,
      freeFireId: null,
      createdAt: new Date(),
    };
    this.users.set(demoUser.id, demoUser);

    const tournaments: Tournament[] = [
      {
        id: "t-1",
        slug: "pubg-weekly-championship",
        title: "PUBG Weekly Championship",
        game: "PUBG Mobile",
        description: "Join the ultimate PUBG Mobile battle! Compete against the best players in Kenya and win amazing cash prizes.",
        rules: null,
        bannerImage: null,
        entryFee: 200,
        prizePool: 10000,
        firstPrize: 5000,
        secondPrize: 3000,
        thirdPrize: 2000,
        maxParticipants: 100,
        currentParticipants: 67,
        format: "single_elimination",
        status: "upcoming",
        whatsappGroupLink: "https://chat.whatsapp.com/example1",
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
      {
        id: "t-2",
        slug: "fifa-legends-cup",
        title: "FIFA Legends Cup",
        game: "FIFA",
        description: "Show off your FIFA skills in this exciting tournament. Top prizes await the champions!",
        rules: null,
        bannerImage: null,
        entryFee: 150,
        prizePool: 7500,
        firstPrize: 4000,
        secondPrize: 2500,
        thirdPrize: 1000,
        maxParticipants: 64,
        currentParticipants: 45,
        format: "double_elimination",
        status: "upcoming",
        whatsappGroupLink: "https://chat.whatsapp.com/example2",
        startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
      {
        id: "t-3",
        slug: "cod-mobile-showdown",
        title: "COD Mobile Showdown",
        game: "COD Mobile",
        description: "Battle Royale action at its finest! Join the Call of Duty Mobile tournament.",
        rules: null,
        bannerImage: null,
        entryFee: 100,
        prizePool: 5000,
        firstPrize: 2500,
        secondPrize: 1500,
        thirdPrize: 1000,
        maxParticipants: 50,
        currentParticipants: 50,
        format: "single_elimination",
        status: "live",
        whatsappGroupLink: "https://chat.whatsapp.com/example3",
        startDate: new Date(),
        endDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
      {
        id: "t-4",
        slug: "free-fire-battle-royale",
        title: "Free Fire Battle Royale",
        game: "Free Fire",
        description: "Survive and conquer! Free Fire tournament with exciting prizes.",
        rules: null,
        bannerImage: null,
        entryFee: 50,
        prizePool: 3000,
        firstPrize: 1500,
        secondPrize: 1000,
        thirdPrize: 500,
        maxParticipants: 100,
        currentParticipants: 32,
        format: "single_elimination",
        status: "upcoming",
        whatsappGroupLink: null,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      },
    ];

    tournaments.forEach(t => this.tournaments.set(t.id, t));

    const winners: Winner[] = [
      {
        id: "w-1",
        tournamentId: "t-5",
        userId: "user-1",
        position: 1,
        prizeAmount: 5000,
        isPaid: true,
        paidAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ];
    winners.forEach(w => this.winners.set(w.id, w));

    const payments: Payment[] = [
      {
        id: "p-1",
        registrationId: "r-pending-1",
        userId: "user-2",
        tournamentId: "t-1",
        amount: 200,
        mpesaCode: "QJK2ABC123",
        screenshotUrl: null,
        phoneUsed: "0712345678",
        status: "pending",
        verifiedBy: null,
        verifiedAt: null,
        rejectionReason: null,
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: "p-2",
        registrationId: "r-pending-2",
        userId: "user-3",
        tournamentId: "t-2",
        amount: 150,
        mpesaCode: "QJK2DEF456",
        screenshotUrl: null,
        phoneUsed: "0723456789",
        status: "pending",
        verifiedBy: null,
        verifiedAt: null,
        rejectionReason: null,
        createdAt: new Date(Date.now() - 15 * 60 * 1000),
      },
    ];
    payments.forEach(p => this.payments.set(p.id, p));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      phone: insertUser.phone,
      password: insertUser.password,
      username: insertUser.username,
      email: insertUser.email || null,
      avatar: null,
      role: "user",
      walletBalance: 0,
      pendingWinnings: 0,
      totalEarnings: 0,
      pubgId: null,
      fifaId: null,
      codId: null,
      freeFireId: null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...data };
    this.users.set(id, updated);
    return updated;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getTournaments(): Promise<Tournament[]> {
    return Array.from(this.tournaments.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }

  async getTournamentBySlug(slug: string): Promise<Tournament | undefined> {
    return Array.from(this.tournaments.values()).find(t => t.slug === slug);
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const id = randomUUID();
    const tournament: Tournament = {
      ...insertTournament,
      id,
      currentParticipants: 0,
      createdAt: new Date(),
    };
    this.tournaments.set(id, tournament);
    return tournament;
  }

  async updateTournament(id: string, data: Partial<Tournament>): Promise<Tournament | undefined> {
    const tournament = this.tournaments.get(id);
    if (!tournament) return undefined;
    const updated = { ...tournament, ...data };
    this.tournaments.set(id, updated);
    return updated;
  }

  async deleteTournament(id: string): Promise<boolean> {
    return this.tournaments.delete(id);
  }

  async getRegistrations(): Promise<Registration[]> {
    return Array.from(this.registrations.values());
  }

  async getRegistrationsByUser(userId: string): Promise<Registration[]> {
    return Array.from(this.registrations.values()).filter(r => r.userId === userId);
  }

  async getRegistrationsByTournament(tournamentId: string): Promise<Registration[]> {
    return Array.from(this.registrations.values()).filter(r => 
      r.tournamentId === tournamentId && r.status === "verified"
    );
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    return this.registrations.get(id);
  }

  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const id = randomUUID();
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const registration: Registration = {
      ...insertRegistration,
      id,
      status: "pending_payment",
      joinCode,
      whatsappInviteSent: false,
      createdAt: new Date(),
    };
    this.registrations.set(id, registration);
    return registration;
  }

  async updateRegistration(id: string, data: Partial<Registration>): Promise<Registration | undefined> {
    const registration = this.registrations.get(id);
    if (!registration) return undefined;
    const updated = { ...registration, ...data };
    this.registrations.set(id, updated);
    return updated;
  }

  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getPaymentsByStatus(status: string): Promise<Payment[]> {
    return Array.from(this.payments.values())
      .filter(p => p.status === status)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async getPaymentByRegistration(registrationId: string): Promise<Payment | undefined> {
    return Array.from(this.payments.values()).find(p => p.registrationId === registrationId);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      status: "pending",
      verifiedBy: null,
      verifiedAt: null,
      rejectionReason: null,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, data: Partial<Payment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;
    const updated = { ...payment, ...data };
    this.payments.set(id, updated);
    return updated;
  }

  async getMatches(tournamentId: string): Promise<Match[]> {
    return Array.from(this.matches.values())
      .filter(m => m.tournamentId === tournamentId)
      .sort((a, b) => a.round - b.round || a.matchNumber - b.matchNumber);
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = {
      ...insertMatch,
      id,
      player1Score: null,
      player2Score: null,
      winnerId: null,
      status: "pending",
      completedAt: null,
      createdAt: new Date(),
    };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, data: Partial<Match>): Promise<Match | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;
    const updated = { ...match, ...data };
    this.matches.set(id, updated);
    return updated;
  }

  async getMarketplaceListings(): Promise<MarketplaceListing[]> {
    return Array.from(this.marketplaceListings.values())
      .filter(l => l.status === "active")
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getMarketplaceListing(id: string): Promise<MarketplaceListing | undefined> {
    return this.marketplaceListings.get(id);
  }

  async createMarketplaceListing(insertListing: InsertMarketplaceListing): Promise<MarketplaceListing> {
    const id = randomUUID();
    const listing: MarketplaceListing = {
      ...insertListing,
      id,
      status: "active",
      createdAt: new Date(),
    };
    this.marketplaceListings.set(id, listing);
    return listing;
  }

  async updateMarketplaceListing(id: string, data: Partial<MarketplaceListing>): Promise<MarketplaceListing | undefined> {
    const listing = this.marketplaceListings.get(id);
    if (!listing) return undefined;
    const updated = { ...listing, ...data };
    this.marketplaceListings.set(id, updated);
    return updated;
  }

  async getSupportTickets(): Promise<SupportTicket[]> {
    return Array.from(this.supportTickets.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getSupportTicketsByUser(userId: string): Promise<SupportTicket[]> {
    return Array.from(this.supportTickets.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getSupportTicket(id: string): Promise<SupportTicket | undefined> {
    return this.supportTickets.get(id);
  }

  async createSupportTicket(insertTicket: InsertSupportTicket): Promise<SupportTicket> {
    const id = randomUUID();
    const ticket: SupportTicket = {
      ...insertTicket,
      id,
      status: "open",
      priority: "medium",
      adminResponse: null,
      respondedBy: null,
      respondedAt: null,
      createdAt: new Date(),
    };
    this.supportTickets.set(id, ticket);
    return ticket;
  }

  async updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket | undefined> {
    const ticket = this.supportTickets.get(id);
    if (!ticket) return undefined;
    const updated = { ...ticket, ...data };
    this.supportTickets.set(id, updated);
    return updated;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationRead(id: string): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;
    notification.isRead = true;
    this.notifications.set(id, notification);
    return notification;
  }

  async getWinners(): Promise<Winner[]> {
    return Array.from(this.winners.values());
  }

  async getRecentWinners(limit: number): Promise<Winner[]> {
    return Array.from(this.winners.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async createWinner(insertWinner: InsertWinner): Promise<Winner> {
    const id = randomUUID();
    const winner: Winner = {
      ...insertWinner,
      id,
      isPaid: false,
      paidAt: null,
      createdAt: new Date(),
    };
    this.winners.set(id, winner);
    return winner;
  }
}

export const storage = new MemStorage();
