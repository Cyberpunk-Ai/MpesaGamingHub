import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  Trophy, Users, Calendar, Clock, Zap, CheckCircle, AlertCircle,
  ArrowLeft, Share2, Copy, Check, MessageCircle, Award
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { PaymentModal } from "@/components/payment-modal";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { Tournament, Registration, User, Match } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TournamentDetailData extends Tournament {
  participants: (Registration & { user: User })[];
  matches: Match[];
}

const gameImages: Record<string, string> = {
  "PUBG Mobile": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200&h=400&fit=crop",
  "FIFA": "https://images.unsplash.com/photo-1493711662062-fa541f7f3d24?w=1200&h=400&fit=crop",
  "COD Mobile": "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0e?w=1200&h=400&fit=crop",
  "Free Fire": "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&h=400&fit=crop",
};

export default function TournamentDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: tournament, isLoading } = useQuery<TournamentDetailData>({
    queryKey: [`/api/tournaments/${slug}`],
    enabled: !!slug,
  });

  const { data: myRegistrations } = useQuery<Registration[]>({
    queryKey: ["/api/registrations/my"],
    enabled: !!user,
  });

  const myRegistration = myRegistrations?.find(r => r.tournamentId === tournament?.id);
  const isRegistered = !!myRegistration;
  const registrationStatus = myRegistration?.status;

  const spotsLeft = tournament ? tournament.maxParticipants - (tournament.currentParticipants || 0) : 0;
  const spotsPercentage = tournament 
    ? ((tournament.currentParticipants || 0) / tournament.maxParticipants) * 100 
    : 0;
  const isLive = tournament?.status === "live";
  const isUpcoming = tournament?.status === "upcoming";
  const isFull = spotsLeft <= 0;

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "TBD";
    return new Date(date).toLocaleDateString("en-KE", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Link copied to clipboard!" });
    } catch {
      toast({ title: "Failed to copy link", variant: "destructive" });
    }
  };

  const handleRegister = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to register for tournaments",
        variant: "destructive",
      });
      return;
    }
    setPaymentModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-40 mb-6" />
          <Skeleton className="aspect-[3/1] rounded-lg mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48" />
              <Skeleton className="h-64" />
            </div>
            <div>
              <Skeleton className="h-80" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen py-20 text-center">
        <Trophy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-display text-2xl font-bold mb-2">Tournament Not Found</h1>
        <p className="text-muted-foreground mb-4">This tournament doesn't exist or has been removed</p>
        <Link href="/tournaments">
          <Button>Browse Tournaments</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 lg:pb-8">
      <div className="container mx-auto px-4 py-8">
        {/* Back button */}
        <Link href="/tournaments">
          <Button variant="ghost" className="mb-6 gap-2" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
            Back to Tournaments
          </Button>
        </Link>

        {/* Banner */}
        <div className="relative aspect-[3/1] md:aspect-[4/1] rounded-lg overflow-hidden mb-8">
          <img
            src={tournament.bannerImage || gameImages[tournament.game] || gameImages["PUBG Mobile"]}
            alt={tournament.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="secondary">{tournament.game}</Badge>
              <Badge variant="outline">{tournament.format?.replace("_", " ")}</Badge>
              {isLive && (
                <Badge className="bg-destructive text-destructive-foreground gap-1 pulse-live">
                  <Zap className="h-3 w-3" /> LIVE
                </Badge>
              )}
              {tournament.status === "completed" && (
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="h-3 w-3" /> Completed
                </Badge>
              )}
            </div>
            <h1 className="font-display text-2xl md:text-4xl font-bold">{tournament.title}</h1>
          </div>

          <Button
            variant="secondary"
            size="icon"
            className="absolute top-4 right-4"
            onClick={handleShare}
            data-testid="button-share"
          >
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-border/50">
                <CardContent className="p-4 text-center">
                  <Trophy className="h-5 w-5 mx-auto text-primary mb-1" />
                  <div className="text-xs text-muted-foreground">Prize Pool</div>
                  <div className="font-display font-bold text-cyan-400">
                    KES {tournament.prizePool?.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 text-center">
                  <Users className="h-5 w-5 mx-auto text-primary mb-1" />
                  <div className="text-xs text-muted-foreground">Participants</div>
                  <div className="font-display font-bold">
                    {tournament.currentParticipants}/{tournament.maxParticipants}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 text-center">
                  <Calendar className="h-5 w-5 mx-auto text-primary mb-1" />
                  <div className="text-xs text-muted-foreground">Start Date</div>
                  <div className="font-display font-bold text-sm">
                    {formatDate(tournament.startDate)}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 text-center">
                  <Award className="h-5 w-5 mx-auto text-primary mb-1" />
                  <div className="text-xs text-muted-foreground">Entry Fee</div>
                  <div className="font-display font-bold text-primary">
                    KES {tournament.entryFee?.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="details">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="rules">Rules</TabsTrigger>
                <TabsTrigger value="participants">
                  Participants ({tournament.currentParticipants || 0})
                </TabsTrigger>
                <TabsTrigger value="bracket">Bracket</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-6 space-y-6">
                    {tournament.description && (
                      <div>
                        <h3 className="font-display font-semibold mb-2">About</h3>
                        <p className="text-muted-foreground">{tournament.description}</p>
                      </div>
                    )}

                    <div>
                      <h3 className="font-display font-semibold mb-3">Prize Distribution</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-md bg-yellow-500/10 border border-yellow-500/30">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-yellow-900 font-bold">1</div>
                            <span className="font-medium">1st Place</span>
                          </div>
                          <span className="font-display font-bold text-cyan-400">
                            KES {(tournament.firstPrize || tournament.prizePool * 0.5)?.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-md bg-gray-400/10 border border-gray-400/30">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center text-gray-900 font-bold">2</div>
                            <span className="font-medium">2nd Place</span>
                          </div>
                          <span className="font-display font-bold text-cyan-400">
                            KES {(tournament.secondPrize || tournament.prizePool * 0.3)?.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-md bg-amber-700/10 border border-amber-700/30">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center text-amber-100 font-bold">3</div>
                            <span className="font-medium">3rd Place</span>
                          </div>
                          <span className="font-display font-bold text-cyan-400">
                            KES {(tournament.thirdPrize || tournament.prizePool * 0.2)?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display font-semibold mb-2">Schedule</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Registration Deadline</span>
                          <span>{formatDate(tournament.registrationDeadline)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tournament Start</span>
                          <span>{formatDate(tournament.startDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tournament End</span>
                          <span>{formatDate(tournament.endDate)}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="rules" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-6 prose prose-sm dark:prose-invert max-w-none">
                    {tournament.rules ? (
                      <div dangerouslySetInnerHTML={{ __html: tournament.rules }} />
                    ) : (
                      <div className="space-y-4">
                        <h3>General Rules</h3>
                        <ul>
                          <li>All participants must join the WhatsApp group for coordination</li>
                          <li>Players must be online at least 15 minutes before their match</li>
                          <li>Use of hacks, cheats, or exploits will result in disqualification</li>
                          <li>Admin decisions are final</li>
                          <li>Screenshots may be required for match results</li>
                        </ul>
                        <h3>Match Rules</h3>
                        <ul>
                          <li>Match format: Best of 1 (unless specified otherwise)</li>
                          <li>Room settings will be shared in WhatsApp group</li>
                          <li>Late joiners may be disqualified after 5 minutes</li>
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="participants" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-6">
                    {tournament.participants && tournament.participants.length > 0 ? (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {tournament.participants.map((participant, index) => (
                          <div
                            key={participant.id}
                            className="flex items-center gap-3 p-3 rounded-md bg-muted/50"
                          >
                            <span className="text-sm text-muted-foreground w-6">
                              #{index + 1}
                            </span>
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={participant.user?.avatar || undefined} />
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {participant.user?.username?.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{participant.user?.username}</p>
                              {participant.teamName && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {participant.teamName}
                                </p>
                              )}
                            </div>
                            {participant.status === "verified" && (
                              <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                        <p className="text-muted-foreground">No verified participants yet</p>
                        <p className="text-sm text-muted-foreground">Be the first to register!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="bracket" className="mt-4">
                <Card className="border-border/50">
                  <CardContent className="p-6">
                    {tournament.matches && tournament.matches.length > 0 ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display font-semibold">Tournament Bracket ({tournament.format?.replace("_", " ")})</h3>
                          <Badge variant="secondary">
                            {tournament.matches.length} Match{tournament.matches.length > 1 ? "es" : ""}
                          </Badge>
                        </div>
                        <div className="space-y-3 overflow-x-auto">
                          {tournament.matches.map((match, idx) => (
                            <div
                              key={match.id}
                              className="p-4 rounded-lg border border-border/50 bg-muted/30 hover:bg-muted/50 transition-colors"
                              data-testid={`match-${idx}`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-muted-foreground uppercase">
                                  Match {idx + 1} • {match.round} Round
                                </span>
                                <Badge
                                  className={cn(
                                    match.status === "completed" && "bg-success/20 text-success border-success/30",
                                    match.status === "in_progress" && "bg-primary/20 text-primary border-primary/30 pulse-live",
                                    match.status === "pending" && "bg-muted text-muted-foreground border-muted-foreground/30"
                                  )}
                                >
                                  {match.status?.replace("_", " ")}
                                </Badge>
                              </div>
                              
                              <div className="space-y-2">
                                {/* Player 1 */}
                                <div className="flex items-center justify-between p-2 rounded bg-background/50 border border-border/30">
                                  <span className="text-sm font-medium">
                                    {match.player1Name || "TBD"}
                                  </span>
                                  {match.winner === "player1" ? (
                                    <Badge className="bg-success/20 text-success">Winner</Badge>
                                  ) : (
                                    <span className="text-sm font-display font-bold text-muted-foreground">
                                      {match.player1Score !== undefined ? match.player1Score : "-"}
                                    </span>
                                  )}
                                </div>
                                
                                {/* VS */}
                                <div className="text-center">
                                  <span className="text-xs text-muted-foreground font-medium">VS</span>
                                </div>
                                
                                {/* Player 2 */}
                                <div className="flex items-center justify-between p-2 rounded bg-background/50 border border-border/30">
                                  <span className="text-sm font-medium">
                                    {match.player2Name || "TBD"}
                                  </span>
                                  {match.winner === "player2" ? (
                                    <Badge className="bg-success/20 text-success">Winner</Badge>
                                  ) : (
                                    <span className="text-sm font-display font-bold text-muted-foreground">
                                      {match.player2Score !== undefined ? match.player2Score : "-"}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-display font-semibold mb-2">Tournament Bracket</h3>
                        <p className="text-muted-foreground mb-1">
                          {tournament.status === "upcoming" && "Bracket will be generated when the tournament starts"}
                          {tournament.status === "live" && "Loading bracket..."}
                          {tournament.status === "registration_closed" && "Bracket is being prepared"}
                          {tournament.status === "completed" && "Tournament has ended"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Format: {tournament.format?.replace(/_/g, " ")} • {tournament.maxParticipants} participants max
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Registration Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-border/50 gradient-border-hover">
              <CardHeader className="pb-4">
                <CardTitle className="font-display">Registration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Spots progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Spots Remaining</span>
                    <span className={cn(
                      "font-medium",
                      spotsLeft <= 5 && spotsLeft > 0 && "text-warning",
                      isFull && "text-destructive"
                    )}>
                      {isFull ? "Full" : `${spotsLeft} left`}
                    </span>
                  </div>
                  <Progress value={spotsPercentage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {tournament.currentParticipants || 0} of {tournament.maxParticipants} registered
                  </p>
                </div>

                <Separator />

                {/* Price info */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Entry Fee</span>
                    <span className="font-display font-bold text-primary">
                      KES {tournament.entryFee?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Prize Pool</span>
                    <span className="font-display font-bold text-cyan-400">
                      KES {tournament.prizePool?.toLocaleString()}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Registration status */}
                {isRegistered ? (
                  <div className="space-y-3">
                    <div className={cn(
                      "p-3 rounded-md border",
                      registrationStatus === "verified" && "bg-success/10 border-success/30",
                      registrationStatus === "payment_submitted" && "bg-warning/10 border-warning/30",
                      registrationStatus === "pending_payment" && "bg-muted border-muted-foreground/30",
                      registrationStatus === "rejected" && "bg-destructive/10 border-destructive/30"
                    )}>
                      <div className="flex items-center gap-2">
                        {registrationStatus === "verified" && (
                          <CheckCircle className="h-4 w-4 text-success" />
                        )}
                        {registrationStatus === "payment_submitted" && (
                          <Clock className="h-4 w-4 text-warning" />
                        )}
                        {registrationStatus === "pending_payment" && (
                          <AlertCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                        {registrationStatus === "rejected" && (
                          <AlertCircle className="h-4 w-4 text-destructive" />
                        )}
                        <span className="font-medium capitalize">
                          {registrationStatus?.replace("_", " ")}
                        </span>
                      </div>
                      {registrationStatus === "verified" && myRegistration?.joinCode && (
                        <p className="text-xs mt-2">
                          Join Code: <code className="font-mono bg-muted px-1 rounded">{myRegistration.joinCode}</code>
                        </p>
                      )}
                    </div>
                    
                    {tournament.whatsappGroupLink && registrationStatus === "verified" && (
                      <a href={tournament.whatsappGroupLink} target="_blank" rel="noopener noreferrer">
                        <Button className="w-full gap-2 bg-[#25D366] hover:bg-[#22c55e]" data-testid="button-join-whatsapp">
                          <SiWhatsapp className="h-4 w-4" />
                          Join WhatsApp Group
                        </Button>
                      </a>
                    )}
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    size="lg"
                    disabled={isFull || tournament.status === "completed" || tournament.status === "registration_closed"}
                    onClick={handleRegister}
                    data-testid="button-register-tournament"
                  >
                    {isFull ? (
                      "Registration Full"
                    ) : tournament.status === "completed" ? (
                      "Tournament Ended"
                    ) : (
                      <>
                        <Trophy className="h-4 w-4 mr-2" />
                        Register Now
                      </>
                    )}
                  </Button>
                )}

                {!user && !isRegistered && (
                  <p className="text-xs text-center text-muted-foreground">
                    <Link href="/login" className="text-primary hover:underline">Login</Link> or{" "}
                    <Link href="/register" className="text-primary hover:underline">register</Link> to join
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Mobile fixed CTA */}
      {!isRegistered && isUpcoming && !isFull && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur border-t border-border lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Entry Fee</p>
              <p className="font-display font-bold text-primary">
                KES {tournament.entryFee?.toLocaleString()}
              </p>
            </div>
            <Button size="lg" onClick={handleRegister} data-testid="button-register-mobile">
              <Trophy className="h-4 w-4 mr-2" />
              Register Now
            </Button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {tournament && (
        <PaymentModal
          tournament={tournament}
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
        />
      )}
    </div>
  );
}
