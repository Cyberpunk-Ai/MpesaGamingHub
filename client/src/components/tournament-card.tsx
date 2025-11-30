import { Link } from "wouter";
import { Calendar, Users, Trophy, Clock, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Tournament } from "@shared/schema";
import { cn } from "@/lib/utils";

const gameImages: Record<string, string> = {
  "PUBG Mobile": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=400&fit=crop",
  "FIFA": "https://images.unsplash.com/photo-1493711662062-fa541f7f3d24?w=800&h=400&fit=crop",
  "COD Mobile": "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0e?w=800&h=400&fit=crop",
  "Free Fire": "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=400&fit=crop",
};

const gameColors: Record<string, string> = {
  "PUBG Mobile": "from-amber-500/20 to-orange-600/20",
  "FIFA": "from-green-500/20 to-emerald-600/20",
  "COD Mobile": "from-red-500/20 to-rose-600/20",
  "Free Fire": "from-orange-500/20 to-yellow-600/20",
};

interface TournamentCardProps {
  tournament: Tournament;
  compact?: boolean;
}

export function TournamentCard({ tournament, compact = false }: TournamentCardProps) {
  const spotsLeft = tournament.maxParticipants - (tournament.currentParticipants || 0);
  const isLive = tournament.status === "live";
  const isUpcoming = tournament.status === "upcoming";
  const isFull = spotsLeft <= 0;

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "TBD";
    return new Date(date).toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card
      className={cn(
        "group overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 gradient-border-hover card-glow",
        compact ? "" : "h-full"
      )}
      data-testid={`tournament-card-${tournament.id}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <div className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-60",
          gameColors[tournament.game] || "from-primary/20 to-cyan-500/20"
        )} />
        <img
          src={tournament.bannerImage || gameImages[tournament.game] || gameImages["PUBG Mobile"]}
          alt={tournament.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
            {tournament.game}
          </Badge>
          {isLive && (
            <Badge className="bg-destructive text-destructive-foreground gap-1 pulse-live">
              <Zap className="h-3 w-3" /> LIVE
            </Badge>
          )}
          {tournament.format && (
            <Badge variant="outline" className="bg-background/80 backdrop-blur-sm border-border/50">
              {tournament.format.replace("_", " ")}
            </Badge>
          )}
        </div>

        <div className="absolute bottom-3 right-3">
          <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-md px-2 py-1">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className={cn(
              "text-sm font-medium",
              spotsLeft <= 5 && spotsLeft > 0 && "text-warning",
              isFull && "text-destructive"
            )}>
              {isFull ? "Full" : `${spotsLeft} spots left`}
            </span>
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {tournament.title}
          </h3>
          {tournament.description && !compact && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {tournament.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">Entry Fee</div>
            <div className="font-display font-bold text-primary">
              KES {tournament.entryFee?.toLocaleString()}
            </div>
          </div>
          <div className="space-y-1 text-right">
            <div className="text-xs text-muted-foreground">Prize Pool</div>
            <div className="font-display font-bold text-cyan-400">
              KES {tournament.prizePool?.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(tournament.startDate)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            <span>{tournament.currentParticipants || 0}/{tournament.maxParticipants}</span>
          </div>
        </div>

        <Link href={`/tournaments/${tournament.slug}`}>
          <Button 
            className="w-full"
            variant={isLive ? "default" : "secondary"}
            disabled={isFull && !isLive}
            data-testid={`button-view-tournament-${tournament.id}`}
          >
            {isLive ? (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Watch Live
              </>
            ) : isFull ? (
              "Registration Closed"
            ) : (
              <>
                <Trophy className="h-4 w-4 mr-2" />
                View Tournament
              </>
            )}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
