import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema, loginSchema, insertRegistrationSchema,
  paymentSubmissionSchema, insertMarketplaceListingSchema,
  insertSupportTicketSchema, insertTournamentSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existingPhone = await storage.getUserByPhone(data.phone);
      if (existingPhone) {
        return res.status(400).json({ message: "Phone number already registered" });
      }

      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const user = await storage.createUser(data);
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByPhone(data.phone);
      if (!user || user.password !== data.password) {
        return res.status(401).json({ message: "Invalid phone number or password" });
      }

      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.patch("/api/users/me", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const user = await storage.updateUser(userId, req.body);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Update failed" });
    }
  });

  app.get("/api/tournaments", async (_req: Request, res: Response) => {
    try {
      const tournaments = await storage.getTournaments();
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournaments" });
    }
  });

  app.get("/api/tournaments/:slug", async (req: Request, res: Response) => {
    try {
      const tournament = await storage.getTournamentBySlug(req.params.slug);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }

      const registrations = await storage.getRegistrationsByTournament(tournament.id);
      const users = await storage.getAllUsers();
      const matches = await storage.getMatches(tournament.id);
      
      const participantsWithUsers = registrations.map(reg => ({
        ...reg,
        user: users.find(u => u.id === reg.userId),
      }));

      res.json({
        ...tournament,
        participants: participantsWithUsers,
        matches,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournament" });
    }
  });

  app.get("/api/registrations/my", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const registrations = await storage.getRegistrationsByUser(userId);
      const tournaments = await storage.getTournaments();

      const registrationsWithTournaments = registrations.map(reg => ({
        ...reg,
        tournament: tournaments.find(t => t.id === reg.tournamentId),
      }));

      res.json(registrationsWithTournaments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.post("/api/registrations", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { tournamentId, mpesaCode, phoneUsed, teamName } = req.body;

      const tournament = await storage.getTournament(tournamentId);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }

      const existingRegistrations = await storage.getRegistrationsByUser(userId);
      if (existingRegistrations.some(r => r.tournamentId === tournamentId)) {
        return res.status(400).json({ message: "Already registered for this tournament" });
      }

      const registration = await storage.createRegistration({
        tournamentId,
        userId,
        teamName: teamName || null,
      });

      const payment = await storage.createPayment({
        registrationId: registration.id,
        userId,
        tournamentId,
        amount: tournament.entryFee,
        mpesaCode: mpesaCode || null,
        screenshotUrl: null,
        phoneUsed: phoneUsed || null,
      });

      await storage.updateRegistration(registration.id, { status: "payment_submitted" });

      res.json({ registration, payment });
    } catch (error) {
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.get("/api/marketplace", async (_req: Request, res: Response) => {
    try {
      const listings = await storage.getMarketplaceListings();
      const users = await storage.getAllUsers();

      const listingsWithSellers = listings.map(listing => ({
        ...listing,
        seller: users.find(u => u.id === listing.sellerId),
      }));

      res.json(listingsWithSellers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch listings" });
    }
  });

  app.post("/api/marketplace", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const data = insertMarketplaceListingSchema.parse({
        ...req.body,
        sellerId: userId,
      });

      const listing = await storage.createMarketplaceListing(data);
      res.json(listing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create listing" });
    }
  });

  app.get("/api/support/tickets", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const tickets = await storage.getSupportTicketsByUser(userId);
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.post("/api/support/tickets", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const data = insertSupportTicketSchema.parse({
        ...req.body,
        userId,
      });

      const ticket = await storage.createSupportTicket(data);
      res.json(ticket);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  app.get("/api/notifications", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get("/api/winners/recent", async (_req: Request, res: Response) => {
    try {
      const winners = await storage.getRecentWinners(10);
      const users = await storage.getAllUsers();
      const tournaments = await storage.getTournaments();

      const winnersWithDetails = winners.map(winner => ({
        ...winner,
        user: users.find(u => u.id === winner.userId),
        tournament: tournaments.find(t => t.id === winner.tournamentId),
      }));

      res.json(winnersWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch winners" });
    }
  });

  app.get("/api/leaderboard", async (_req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const winners = await storage.getWinners();

      const leaderboard = users
        .filter(u => u.role !== "admin")
        .map(user => {
          const userWins = winners.filter(w => w.userId === user.id);
          return {
            user,
            totalWinnings: userWins.reduce((sum, w) => sum + w.prizeAmount, 0),
            tournamentsWon: userWins.filter(w => w.position === 1).length,
            gamesPlayed: userWins.length,
          };
        })
        .sort((a, b) => b.totalWinnings - a.totalWinnings)
        .slice(0, 50);

      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get("/api/admin/stats", async (req: Request, res: Response) => {
    try {
      const payments = await storage.getPayments();
      const users = await storage.getAllUsers();
      const tournaments = await storage.getTournaments();
      const tickets = await storage.getSupportTickets();

      const stats = {
        pendingPayments: payments.filter(p => p.status === "pending").length,
        totalUsers: users.filter(u => u.role !== "admin").length,
        activeTournaments: tournaments.filter(t => t.status === "live" || t.status === "upcoming").length,
        openTickets: tickets.filter(t => t.status === "open" || t.status === "in_progress").length,
        totalRevenue: payments.filter(p => p.status === "approved").reduce((sum, p) => sum + p.amount, 0),
        todayPayments: payments.filter(p => {
          const today = new Date();
          const paymentDate = new Date(p.createdAt!);
          return paymentDate.toDateString() === today.toDateString();
        }).length,
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/payments", async (_req: Request, res: Response) => {
    try {
      const payments = await storage.getPayments();
      const users = await storage.getAllUsers();
      const tournaments = await storage.getTournaments();

      const paymentsWithDetails = payments.map(payment => ({
        ...payment,
        user: users.find(u => u.id === payment.userId),
        tournament: tournaments.find(t => t.id === payment.tournamentId),
      }));

      res.json(paymentsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.get("/api/admin/payments/pending", async (_req: Request, res: Response) => {
    try {
      const payments = await storage.getPaymentsByStatus("pending");
      const users = await storage.getAllUsers();
      const tournaments = await storage.getTournaments();

      const paymentsWithDetails = payments.map(payment => ({
        ...payment,
        user: users.find(u => u.id === payment.userId),
        tournament: tournaments.find(t => t.id === payment.tournamentId),
      }));

      res.json(paymentsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pending payments" });
    }
  });

  app.get("/api/admin/payments/recent", async (_req: Request, res: Response) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments.slice(0, 10));
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent payments" });
    }
  });

  app.post("/api/admin/payments/:id/verify", async (req: Request, res: Response) => {
    try {
      const { status, rejectionReason } = req.body;
      const adminId = req.headers["x-user-id"] as string;

      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      await storage.updatePayment(payment.id, {
        status,
        verifiedBy: adminId,
        verifiedAt: new Date(),
        rejectionReason: rejectionReason || null,
      });

      const registration = await storage.getRegistration(payment.registrationId);
      if (registration) {
        await storage.updateRegistration(registration.id, {
          status: status === "approved" ? "verified" : "rejected",
        });

        if (status === "approved") {
          const tournament = await storage.getTournament(payment.tournamentId);
          if (tournament) {
            await storage.updateTournament(tournament.id, {
              currentParticipants: (tournament.currentParticipants || 0) + 1,
            });
          }

          await storage.createNotification({
            userId: payment.userId,
            type: "payment_approved",
            title: "Payment Approved!",
            message: "Your tournament registration has been confirmed. Check your email for the WhatsApp group invite.",
            data: { tournamentId: payment.tournamentId },
          });
        } else {
          await storage.createNotification({
            userId: payment.userId,
            type: "payment_rejected",
            title: "Payment Rejected",
            message: rejectionReason || "Your payment could not be verified. Please contact support.",
            data: { tournamentId: payment.tournamentId },
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Verification failed" });
    }
  });

  app.post("/api/admin/tournaments", async (req: Request, res: Response) => {
    try {
      const data = insertTournamentSchema.parse(req.body);
      const tournament = await storage.createTournament(data);
      res.json(tournament);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create tournament" });
    }
  });

  app.patch("/api/admin/tournaments/:id", async (req: Request, res: Response) => {
    try {
      const tournament = await storage.updateTournament(req.params.id, req.body);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to update tournament" });
    }
  });

  app.delete("/api/admin/tournaments/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteTournament(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete tournament" });
    }
  });

  return httpServer;
}
