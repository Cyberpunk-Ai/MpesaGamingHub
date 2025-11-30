import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard, CreditCard, Trophy, Users, MessageCircle,
  ShieldCheck, TrendingUp, AlertCircle, Clock, CheckCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import type { Payment, Tournament, SupportTicket, User } from "@shared/schema";
import { cn } from "@/lib/utils";

interface AdminStats {
  pendingPayments: number;
  totalUsers: number;
  activeTournaments: number;
  openTickets: number;
  totalRevenue: number;
  todayPayments: number;
}

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/support", label: "Support", icon: MessageCircle },
];

export default function AdminDashboard() {
  const [location] = useLocation();
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: user?.role === "admin",
  });

  const { data: pendingPayments } = useQuery<Payment[]>({
    queryKey: ["/api/admin/payments/pending"],
    enabled: user?.role === "admin",
  });

  const { data: recentPayments } = useQuery<Payment[]>({
    queryKey: ["/api/admin/payments/recent"],
    enabled: user?.role === "admin",
  });

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <ShieldCheck className="h-12 w-12 mx-auto text-destructive mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-4">You don't have permission to access this page</p>
          <Link href="/">
            <a className="text-primary hover:underline">Return to Home</a>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-sidebar p-4">
        <div className="flex items-center gap-2 px-2 mb-8">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-lg">Admin Panel</span>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  location === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                data-testid={`admin-nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Mobile Nav */}
          <div className="lg:hidden flex gap-2 mb-6 overflow-x-auto pb-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Badge
                  variant={location === item.href ? "default" : "secondary"}
                  className="gap-1 cursor-pointer"
                >
                  <item.icon className="h-3 w-3" />
                  {item.label}
                </Badge>
              </Link>
            ))}
          </div>

          <h1 className="font-display text-3xl font-bold mb-8">Dashboard</h1>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Payments</p>
                    <p className="font-display text-2xl font-bold text-warning">
                      {isLoading ? <Skeleton className="h-8 w-12" /> : stats?.pendingPayments || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-warning/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-warning" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="font-display text-2xl font-bold">
                      {isLoading ? <Skeleton className="h-8 w-12" /> : stats?.totalUsers || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Tournaments</p>
                    <p className="font-display text-2xl font-bold text-cyan-400">
                      {isLoading ? <Skeleton className="h-8 w-12" /> : stats?.activeTournaments || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                    <Trophy className="h-6 w-6 text-cyan-400" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Open Tickets</p>
                    <p className="font-display text-2xl font-bold text-destructive">
                      {isLoading ? <Skeleton className="h-8 w-12" /> : stats?.openTickets || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                    <MessageCircle className="h-6 w-6 text-destructive" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Pending Payments */}
            <Card className="border-warning/30">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  Pending Verifications
                </CardTitle>
                <Link href="/admin/payments">
                  <Badge variant="outline" className="cursor-pointer">View All</Badge>
                </Link>
              </CardHeader>
              <CardContent>
                {pendingPayments && pendingPayments.length > 0 ? (
                  <div className="space-y-3">
                    {pendingPayments.slice(0, 5).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 rounded-md bg-warning/5 border border-warning/20"
                      >
                        <div>
                          <p className="font-medium text-sm">KES {payment.amount?.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">
                            Code: {payment.mpesaCode || "Screenshot"}
                          </p>
                        </div>
                        <Link href={`/admin/payments?id=${payment.id}`}>
                          <Badge className="cursor-pointer">Review</Badge>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-10 w-10 mx-auto text-success mb-3" />
                    <p className="text-muted-foreground">All payments verified!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Recent Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentPayments && recentPayments.length > 0 ? (
                  <div className="space-y-3">
                    {recentPayments.slice(0, 5).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 rounded-md bg-muted/30"
                      >
                        <div>
                          <p className="font-medium text-sm">KES {payment.amount?.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(payment.createdAt!).toLocaleString()}
                          </p>
                        </div>
                        <Badge
                          className={cn(
                            payment.status === "approved" && "bg-success/20 text-success border-success/30",
                            payment.status === "rejected" && "bg-destructive/20 text-destructive border-destructive/30",
                            payment.status === "pending" && "bg-warning/20 text-warning border-warning/30"
                          )}
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CreditCard className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No recent payments</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
