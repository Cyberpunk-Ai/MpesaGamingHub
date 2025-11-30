import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Search, Filter, X, Trophy, Zap, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TournamentCard } from "@/components/tournament-card";
import type { Tournament } from "@shared/schema";

const games = ["All Games", "PUBG Mobile", "FIFA", "COD Mobile", "Free Fire"];
const statuses = ["all", "upcoming", "live", "completed"];
const formats = ["All Formats", "single_elimination", "double_elimination", "round_robin"];

export default function Tournaments() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGame, setSelectedGame] = useState(searchParams.get("game") || "All Games");
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get("status") || "all");
  const [selectedFormat, setSelectedFormat] = useState("All Formats");
  const [showFilters, setShowFilters] = useState(false);

  const { data: tournaments, isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
  });

  const filteredTournaments = useMemo(() => {
    if (!tournaments) return [];

    return tournaments.filter((tournament) => {
      const matchesSearch = tournament.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tournament.game.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesGame = selectedGame === "All Games" || tournament.game === selectedGame;
      const matchesStatus = selectedStatus === "all" || tournament.status === selectedStatus;
      const matchesFormat = selectedFormat === "All Formats" || tournament.format === selectedFormat;

      return matchesSearch && matchesGame && matchesStatus && matchesFormat;
    });
  }, [tournaments, searchQuery, selectedGame, selectedStatus, selectedFormat]);

  const liveTournaments = filteredTournaments.filter(t => t.status === "live");
  const upcomingTournaments = filteredTournaments.filter(t => t.status === "upcoming");
  const completedTournaments = filteredTournaments.filter(t => t.status === "completed");

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGame("All Games");
    setSelectedStatus("all");
    setSelectedFormat("All Formats");
  };

  const hasActiveFilters = searchQuery || selectedGame !== "All Games" || 
    selectedStatus !== "all" || selectedFormat !== "All Formats";

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Tournaments</h1>
          <p className="text-muted-foreground">
            Browse and join tournaments across all games
          </p>
        </div>

        {/* Search & Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tournaments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-tournaments"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <Filter className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-1">Active</Badge>
                )}
              </Button>
              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters} data-testid="button-clear-filters">
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {showFilters && (
            <Card className="animate-slide-up">
              <CardContent className="p-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Game</label>
                    <Select value={selectedGame} onValueChange={setSelectedGame}>
                      <SelectTrigger data-testid="select-game">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {games.map((game) => (
                          <SelectItem key={game} value={game}>{game}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger data-testid="select-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="live">Live</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Format</label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                      <SelectTrigger data-testid="select-format">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All Formats">All Formats</SelectItem>
                        <SelectItem value="single_elimination">Single Elimination</SelectItem>
                        <SelectItem value="double_elimination">Double Elimination</SelectItem>
                        <SelectItem value="round_robin">Round Robin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Status tabs */}
          <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
            <TabsList className="grid w-full sm:w-auto grid-cols-4 sm:inline-grid">
              <TabsTrigger value="all" className="gap-1" data-testid="tab-all">
                All
                <Badge variant="secondary" className="ml-1 text-xs">{filteredTournaments.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="live" className="gap-1" data-testid="tab-live">
                <Zap className="h-3 w-3" />
                Live
                <Badge variant="secondary" className="ml-1 text-xs">{liveTournaments.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="gap-1" data-testid="tab-upcoming">
                <Calendar className="h-3 w-3" />
                Upcoming
                <Badge variant="secondary" className="ml-1 text-xs">{upcomingTournaments.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">
                <Trophy className="h-3 w-3" />
                Completed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="aspect-[16/9]" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex justify-between">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredTournaments.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-display text-xl font-semibold mb-2">No Tournaments Found</h3>
            <p className="text-muted-foreground mb-4">
              {hasActiveFilters
                ? "Try adjusting your filters or search query"
                : "Check back soon for new tournaments!"}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
