import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Zap, Users, Wallet, ArrowRight, Shield, Clock, MessageCircle, ChevronRight, Star } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { TournamentCard } from "@/components/tournament-card";
import type { Tournament, Winner, User } from "@shared/schema";

const games = [
  { name: "PUBG Mobile", icon: "🎮", color: "from-amber-500 to-orange-600" },
  { name: "FIFA", icon: "⚽", color: "from-green-500 to-emerald-600" },
  { name: "COD Mobile", icon: "🔫", color: "from-red-500 to-rose-600" },
  { name: "Free Fire", icon: "🔥", color: "from-orange-500 to-yellow-600" },
];

const features = [
  {
    icon: Shield,
    title: "Secure Payments",
    description: "Pay entry fees safely via M-Pesa with instant verification",
  },
  {
    icon: Trophy,
    title: "Win Real Cash",
    description: "Compete for cash prizes paid directly to your M-Pesa",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Groups",
    description: "Join tournament WhatsApp groups for coordination and updates",
  },
  {
    icon: Clock,
    title: "Daily Tournaments",
    description: "New tournaments every day across multiple games",
  },
];

const steps = [
  {
    step: 1,
    title: "Register & Choose Tournament",
    description: "Create your account with your phone number and browse available tournaments",
  },
  {
    step: 2,
    title: "Pay Entry Fee via M-Pesa",
    description: "Pay the entry fee using M-Pesa Paybill and submit your confirmation code",
  },
  {
    step: 3,
    title: "Get Verified & Join",
    description: "Once verified, receive your WhatsApp group invite and tournament join code",
  },
  {
    step: 4,
    title: "Compete & Win",
    description: "Play in the tournament and win cash prizes paid to your M-Pesa",
  },
];

export default function Home() {
  const { data: tournaments, isLoading: tournamentsLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
  });

  const { data: recentWinners, isLoading: winnersLoading } = useQuery<(Winner & { user: User; tournament: Tournament })[]>({
    queryKey: ["/api/winners/recent"],
  });

  const liveTournaments = tournaments?.filter(t => t.status === "live") || [];
  const upcomingTournaments = tournaments?.filter(t => t.status === "upcoming").slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50" />
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            {liveTournaments.length > 0 && (
              <Badge className="bg-destructive/20 text-destructive border-destructive/30 gap-1 py-1.5 px-3" data-testid="badge-live-now">
                <Zap className="h-3.5 w-3.5" />
                {liveTournaments.length} Tournament{liveTournaments.length > 1 ? "s" : ""} Live Now
              </Badge>
            )}

            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight">
              <span className="text-gradient">Compete.</span>{" "}
              <span className="text-foreground">Win.</span>{" "}
              <span className="text-gradient">Dominate.</span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Kenya's premier esports platform. Join tournaments for PUBG Mobile, FIFA, COD Mobile & Free Fire. 
              Pay via M-Pesa, compete, and win real cash prizes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/tournaments">
                <Button size="lg" className="gap-2 text-lg px-8 glow-primary" data-testid="button-browse-tournaments">
                  <Trophy className="h-5 w-5" />
                  Browse Tournaments
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="gap-2 text-lg px-8" data-testid="button-create-account">
                  Create Account
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-8">
              <div className="text-center">
                <div className="font-display text-3xl font-bold text-primary">500+</div>
                <div className="text-sm text-muted-foreground">Tournaments</div>
              </div>
              <div className="text-center">
                <div className="font-display text-3xl font-bold text-cyan-400">10K+</div>
                <div className="text-sm text-muted-foreground">Players</div>
              </div>
              <div className="text-center">
                <div className="font-display text-3xl font-bold text-primary">5M+</div>
                <div className="text-sm text-muted-foreground">KES Won</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center pt-2">
            <div className="w-1 h-2 bg-muted-foreground/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold mb-3">Featured Games</h2>
            <p className="text-muted-foreground">Compete in your favorite mobile games</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {games.map((game) => (
              <Link key={game.name} href={`/tournaments?game=${encodeURIComponent(game.name)}`}>
                <Card className="group cursor-pointer border-border/50 hover:border-primary/30 transition-all duration-300 gradient-border-hover overflow-hidden">
                  <CardContent className="p-6 text-center">
                    <div className={`mx-auto w-16 h-16 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                      {game.icon}
                    </div>
                    <h3 className="font-semibold group-hover:text-primary transition-colors">{game.name}</h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live Tournaments */}
      {liveTournaments.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Badge className="bg-destructive text-destructive-foreground gap-1 pulse-live">
                  <Zap className="h-3 w-3" /> LIVE
                </Badge>
                <h2 className="font-display text-2xl font-bold">Live Tournaments</h2>
              </div>
              <Link href="/tournaments?status=live">
                <Button variant="ghost" className="gap-1" data-testid="link-view-all-live">
                  View All <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveTournaments.slice(0, 3).map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Tournaments */}
      <section className="py-16 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-bold">Upcoming Tournaments</h2>
            <Link href="/tournaments">
              <Button variant="ghost" className="gap-1" data-testid="link-view-all-upcoming">
                View All <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {tournamentsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[16/9]" />
                  <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : upcomingTournaments.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingTournaments.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No Upcoming Tournaments</h3>
              <p className="text-muted-foreground mb-4">Check back soon for new tournaments!</p>
            </Card>
          )}
        </div>
      </section>

      {/* Recent Winners */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold mb-3">Recent Winners</h2>
            <p className="text-muted-foreground">Players who won cash prizes</p>
          </div>

          {winnersLoading ? (
            <div className="flex justify-center gap-4 overflow-x-auto pb-4">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="min-w-[200px] p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : recentWinners && recentWinners.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-4">
              {recentWinners.slice(0, 5).map((winner, index) => (
                <Card key={winner.id} className="min-w-[220px] border-border/50 hover:border-primary/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-12 w-12 border-2 border-primary">
                          <AvatarImage src={winner.user?.avatar || undefined} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {winner.user?.username?.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {winner.position === 1 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center">
                            <Star className="h-3 w-3 text-yellow-900" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{winner.user?.username}</p>
                        <p className="text-xs text-muted-foreground">{winner.tournament?.game}</p>
                        <p className="text-sm font-bold text-cyan-400">
                          +KES {winner.prizeAmount?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center max-w-md mx-auto">
              <Trophy className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No winners yet. Be the first!</p>
            </Card>
          )}

          <div className="text-center mt-8">
            <Link href="/leaderboard">
              <Button variant="outline" className="gap-2" data-testid="button-view-leaderboard">
                View Full Leaderboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes and compete for cash prizes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item) => (
              <Card key={item.step} className="relative border-border/50 overflow-hidden group hover:border-primary/30 transition-colors">
                <div className="absolute top-0 left-0 w-12 h-12 bg-primary/10 flex items-center justify-center">
                  <span className="font-display font-bold text-primary">{item.step}</span>
                </div>
                <CardContent className="pt-16 pb-6 px-6">
                  <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
                {item.step < 4 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ChevronRight className="h-6 w-6 text-muted-foreground/30" />
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3">Why Choose GHX Gaming?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The trusted platform for Kenyan gamers
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/50 hover:border-primary/30 transition-colors group">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary/20 via-primary/10 to-cyan-500/20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Winning?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of Kenyan gamers competing for cash prizes every day
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="gap-2 px-8" data-testid="button-cta-register">
                <Users className="h-5 w-5" />
                Create Free Account
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="gap-2 px-8" data-testid="button-cta-whatsapp">
              <SiWhatsapp className="h-5 w-5" />
              Join Community
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
