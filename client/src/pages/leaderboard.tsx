import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Medal, Crown, Star, TrendingUp, Calendar, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { User, Winner, Tournament } from "@shared/schema";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  user: User;
  totalWinnings: number;
  tournamentsWon: number;
  gamesPlayed: number;
}

interface RecentWinner extends Winner {
  user: User;
  tournament: Tournament;
}

const games = ["All Games", "PUBG Mobile", "FIFA", "COD Mobile", "Free Fire"];

export default function Leaderboard() {
  const [selectedGame, setSelectedGame] = useState("All Games");
  const [selectedPeriod, setSelectedPeriod] = useState("all");

  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard", selectedGame, selectedPeriod],
  });

  const { data: recentWinners, isLoading: winnersLoading } = useQuery<RecentWinner[]>({
    queryKey: ["/api/winners/recent"],
  });

  const getMedalColor = (position: number) => {
    switch (position) {
      case 0: return "text-yellow-500 bg-yellow-500/10";
      case 1: return "text-gray-400 bg-gray-400/10";
      case 2: return "text-amber-700 bg-amber-700/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 0: return Crown;
      case 1: return Medal;
      case 2: return Medal;
      default: return Star;
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-yellow-500/10 mb-4">
            <Trophy className="h-7 w-7 text-yellow-500" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Leaderboard</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Top players ranked by tournament wins and earnings
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
          <Select value={selectedGame} onValueChange={setSelectedGame}>
            <SelectTrigger className="w-full sm:w-48" data-testid="select-leaderboard-game">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {games.map((game) => (
                <SelectItem key={game} value={game}>{game}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tabs value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <TabsList>
              <TabsTrigger value="all">All Time</TabsTrigger>
              <TabsTrigger value="month">This Month</TabsTrigger>
              <TabsTrigger value="week">This Week</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Leaderboard */}
          <div className="lg:col-span-2">
            <Card className="border-border/50">
              <CardHeader className="pb-0">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Top Players
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {leaderboardLoading ? (
                  <div className="space-y-4">
                    {[...Array(10)].map((_, i) => (
                      <Skeleton key={i} className="h-16" />
                    ))}
                  </div>
                ) : leaderboard && leaderboard.length > 0 ? (
                  <div className="space-y-3">
                    {/* Top 3 Podium */}
                    <div className="grid grid-cols-3 gap-4 mb-8">
                      {leaderboard.slice(0, 3).map((entry, index) => {
                        const order = index === 0 ? 1 : index === 1 ? 0 : 2;
                        const actualIndex = order === 0 ? 1 : order === 1 ? 0 : 2;
                        const actualEntry = leaderboard[actualIndex];
                        const MedalIcon = getMedalIcon(actualIndex);
                        
                        return (
                          <div
                            key={actualEntry?.user?.id || index}
                            className={cn(
                              "text-center p-4 rounded-lg border transition-all",
                              actualIndex === 0 
                                ? "bg-yellow-500/5 border-yellow-500/30 -translate-y-4" 
                                : actualIndex === 1
                                ? "bg-gray-400/5 border-gray-400/30"
                                : "bg-amber-700/5 border-amber-700/30"
                            )}
                            style={{ order }}
                          >
                            <div className={cn(
                              "mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3",
                              getMedalColor(actualIndex)
                            )}>
                              <MedalIcon className="h-6 w-6" />
                            </div>
                            <Avatar className="h-16 w-16 mx-auto border-4 border-background">
                              <AvatarImage src={actualEntry?.user?.avatar || undefined} />
                              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                                {actualEntry?.user?.username?.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <h3 className="font-semibold mt-3">{actualEntry?.user?.username}</h3>
                            <p className="text-sm text-muted-foreground">
                              {actualEntry?.tournamentsWon} wins
                            </p>
                            <p className="font-display font-bold text-cyan-400 mt-1">
                              KES {actualEntry?.totalWinnings?.toLocaleString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Rest of leaderboard */}
                    {leaderboard.slice(3).map((entry, index) => (
                      <div
                        key={entry.user?.id}
                        className="flex items-center gap-4 p-3 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors"
                        data-testid={`leaderboard-entry-${index + 4}`}
                      >
                        <span className="w-8 text-center font-display font-bold text-muted-foreground">
                          #{index + 4}
                        </span>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={entry.user?.avatar || undefined} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {entry.user?.username?.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{entry.user?.username}</p>
                          <p className="text-xs text-muted-foreground">
                            {entry.tournamentsWon} wins • {entry.gamesPlayed} games
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display font-bold text-cyan-400">
                            KES {entry.totalWinnings?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-display text-lg font-semibold mb-2">No Rankings Yet</h3>
                    <p className="text-muted-foreground">
                      Win tournaments to appear on the leaderboard!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Winners Sidebar */}
          <div>
            <Card className="border-border/50 sticky top-24">
              <CardHeader className="pb-0">
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Recent Winners
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {winnersLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16" />
                    ))}
                  </div>
                ) : recentWinners && recentWinners.length > 0 ? (
                  <div className="space-y-4">
                    {recentWinners.slice(0, 10).map((winner) => (
                      <div
                        key={winner.id}
                        className="flex items-center gap-3 p-3 rounded-md bg-muted/30"
                        data-testid={`recent-winner-${winner.id}`}
                      >
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={winner.user?.avatar || undefined} />
                            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                              {winner.user?.username?.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          {winner.position === 1 && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                              <Crown className="h-2.5 w-2.5 text-yellow-900" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{winner.user?.username}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {winner.tournament?.title}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={winner.position === 1 ? "default" : "secondary"}
                            className={cn(
                              "text-[10px]",
                              winner.position === 1 && "bg-yellow-500 text-yellow-900"
                            )}
                          >
                            #{winner.position}
                          </Badge>
                          <p className="text-xs font-bold text-cyan-400 mt-1">
                            +KES {winner.prizeAmount?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">No winners yet</p>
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
