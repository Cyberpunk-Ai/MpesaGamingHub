import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Trophy, Wallet, Bell, Clock, CheckCircle, XCircle, ArrowRight,
  Calendar, TrendingUp, AlertCircle, Zap, ChevronRight
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth";
import type { Registration, Tournament, Notification, Payment } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RegistrationWithTournament extends Registration {
  tournament: Tournament;
  payment?: Payment;
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data: registrations, isLoading: registrationsLoading } = useQuery<RegistrationWithTournament[]>({
    queryKey: ["/api/registrations/my"],
    enabled: !!user,
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const pendingRegistrations = registrations?.filter(r => 
    r.status === "pending_payment" || r.status === "payment_submitted"
  ) || [];
  const activeRegistrations = registrations?.filter(r => r.status === "verified") || [];
  const completedRegistrations = registrations?.filter(r => 
    r.tournament?.status === "completed"
  ) || [];

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "TBD";
    return new Date(date).toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "bg-success/20 text-success border-success/30";
      case "payment_submitted": return "bg-warning/20 text-warning border-warning/30";
      case "pending_payment": return "bg-muted text-muted-foreground border-muted-foreground/30";
      case "rejected": return "bg-destructive/20 text-destructive border-destructive/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified": return <CheckCircle className="h-4 w-4" />;
      case "payment_submitted": return <Clock className="h-4 w-4" />;
      case "pending_payment": return <AlertCircle className="h-4 w-4" />;
      case "rejected": return <XCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-muted-foreground mb-4">Please login to view your dashboard</p>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.username}! Here's your tournament overview.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Wallet Balance</p>
                  <p className="font-display text-2xl font-bold text-cyan-400">
                    KES {user.walletBalance?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-cyan-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Winnings</p>
                  <p className="font-display text-2xl font-bold text-warning">
                    KES {user.pendingWinnings?.toLocaleString() || 0}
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
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                  <p className="font-display text-2xl font-bold text-success">
                    KES {user.totalEarnings?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Tournaments</p>
                  <p className="font-display text-2xl font-bold text-primary">
                    {activeRegistrations.length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Trophy className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Verifications */}
            {pendingRegistrations.length > 0 && (
              <Card className="border-warning/30">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-warning" />
                    <CardTitle className="text-lg">Pending Verifications</CardTitle>
                    <Badge variant="secondary">{pendingRegistrations.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {pendingRegistrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          reg.status === "payment_submitted" ? "bg-warning animate-pulse" : "bg-muted-foreground"
                        )} />
                        <div>
                          <p className="font-medium">{reg.tournament?.title}</p>
                          <p className="text-xs text-muted-foreground">{reg.tournament?.game}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(reg.status)}>
                        {getStatusIcon(reg.status)}
                        <span className="ml-1 capitalize">{reg.status?.replace("_", " ")}</span>
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Active Tournaments */}
            <Card className="border-border/50">
              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">My Tournaments</CardTitle>
                </div>
                <Link href="/tournaments">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Browse <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {registrationsLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-20" />
                    ))}
                  </div>
                ) : activeRegistrations.length > 0 ? (
                  <div className="space-y-3">
                    {activeRegistrations.map((reg) => (
                      <Link key={reg.id} href={`/tournaments/${reg.tournament?.slug}`}>
                        <div className="flex items-center justify-between p-4 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary/20 to-cyan-500/20 flex items-center justify-center">
                              <Trophy className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{reg.tournament?.title}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{reg.tournament?.game}</span>
                                <span>•</span>
                                <span>{formatDate(reg.tournament?.startDate)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {reg.tournament?.status === "live" && (
                              <Badge className="bg-destructive text-destructive-foreground gap-1">
                                <Zap className="h-3 w-3" /> LIVE
                              </Badge>
                            )}
                            {reg.tournament?.whatsappGroupLink && (
                              <a 
                                href={reg.tournament.whatsappGroupLink} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-[#25D366]">
                                  <SiWhatsapp className="h-4 w-4" />
                                </Button>
                              </a>
                            )}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground mb-4">No active tournaments</p>
                    <Link href="/tournaments">
                      <Button>Browse Tournaments</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Tournaments */}
            {completedRegistrations.length > 0 && (
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-lg">Past Tournaments</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {completedRegistrations.slice(0, 5).map((reg) => (
                      <div
                        key={reg.id}
                        className="flex items-center justify-between p-3 rounded-md bg-muted/30"
                      >
                        <div>
                          <p className="font-medium text-muted-foreground">{reg.tournament?.title}</p>
                          <p className="text-xs text-muted-foreground">{reg.tournament?.game}</p>
                        </div>
                        <Badge variant="secondary">Completed</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/tournaments">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Trophy className="h-4 w-4" />
                    Join Tournament
                  </Button>
                </Link>
                <Link href="/profile">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Update Gaming IDs
                  </Button>
                </Link>
                <Link href="/support">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Get Support
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="border-border/50">
              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Notifications</CardTitle>
                </div>
                {notifications && notifications.filter(n => !n.isRead).length > 0 && (
                  <Badge variant="secondary">
                    {notifications.filter(n => !n.isRead).length} new
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                {notificationsLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-16" />
                    ))}
                  </div>
                ) : notifications && notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          "p-3 rounded-md border",
                          !notification.isRead ? "bg-primary/5 border-primary/30" : "bg-muted/30 border-transparent"
                        )}
                      >
                        <p className="font-medium text-sm">{notification.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.message}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Bell className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
