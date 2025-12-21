import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LayoutDashboard, CreditCard, Trophy, Users, MessageCircle,
  ShieldCheck, Plus, Edit2, Trash2, Search, Eye, Zap, Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Tournament } from "@shared/schema";
import { cn } from "@/lib/utils";

const tournamentSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  game: z.string().min(1, "Select a game"),
  description: z.string().optional(),
  entryFee: z.coerce.number().min(0, "Entry fee must be 0 or more"),
  prizePool: z.coerce.number().min(1, "Prize pool must be at least 1"),
  firstPrize: z.coerce.number().optional(),
  secondPrize: z.coerce.number().optional(),
  thirdPrize: z.coerce.number().optional(),
  maxParticipants: z.coerce.number().min(2, "At least 2 participants required"),
  format: z.string().min(1, "Select a format"),
  status: z.string().min(1, "Select a status"),
  whatsappGroupLink: z.string().optional(),
  bannerImage: z.string().optional(),
});

type TournamentFormData = z.infer<typeof tournamentSchema>;

const games = ["PUBG Mobile", "FIFA", "COD Mobile", "Free Fire"];
const formats = [
  { value: "single_elimination", label: "Single Elimination" },
  { value: "double_elimination", label: "Double Elimination" },
  { value: "round_robin", label: "Round Robin" },
];
const statuses = [
  { value: "upcoming", label: "Upcoming" },
  { value: "live", label: "Live" },
  { value: "registration_closed", label: "Registration Closed" },
  { value: "completed", label: "Completed" },
];

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/support", label: "Support", icon: MessageCircle },
];

export default function AdminTournaments() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editTournament, setEditTournament] = useState<Tournament | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string>("");

  const { data: tournaments, isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
  });

  const form = useForm<TournamentFormData>({
    resolver: zodResolver(tournamentSchema),
    defaultValues: {
      title: "",
      slug: "",
      game: "",
      description: "",
      entryFee: 100,
      prizePool: 1000,
      maxParticipants: 16,
      format: "single_elimination",
      status: "upcoming",
      whatsappGroupLink: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: TournamentFormData) => {
      return apiRequest("POST", "/api/admin/tournaments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Tournament Created",
        description: "The tournament has been created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to create tournament",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/tournaments/${id}`, null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({
        title: "Tournament Deleted",
        description: "The tournament has been deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete tournament",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const filteredTournaments = tournaments?.filter((tournament) =>
    tournament.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tournament.game.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const onSubmit = (data: TournamentFormData) => {
    createMutation.mutate(data);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <ShieldCheck className="h-12 w-12 mx-auto text-destructive mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">Access Denied</h2>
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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h1 className="font-display text-3xl font-bold">Tournament Management</h1>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tournaments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-60"
                  data-testid="input-search-tournaments"
                />
              </div>
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-create-tournament">
                    <Plus className="h-4 w-4" />
                    Create Tournament
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Tournament</DialogTitle>
                    <DialogDescription>
                      Set up a new tournament for players to register
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="PUBG Weekly Championship"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    form.setValue("slug", generateSlug(e.target.value));
                                  }}
                                  data-testid="input-tournament-title"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="slug"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>URL Slug</FormLabel>
                              <FormControl>
                                <Input placeholder="pubg-weekly-championship" {...field} data-testid="input-tournament-slug" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="game"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Game</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-tournament-game">
                                    <SelectValue placeholder="Select game" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {games.map((game) => (
                                    <SelectItem key={game} value={game}>{game}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="format"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Format</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-tournament-format">
                                    <SelectValue placeholder="Select format" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {formats.map((format) => (
                                    <SelectItem key={format.value} value={format.value}>
                                      {format.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Tournament description..."
                                className="resize-none"
                                {...field}
                                data-testid="input-tournament-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid sm:grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="entryFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Entry Fee (KES)</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} data-testid="input-entry-fee" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="prizePool"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prize Pool (KES)</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} data-testid="input-prize-pool" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="maxParticipants"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Participants</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} data-testid="input-max-participants" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-tournament-status">
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {statuses.map((status) => (
                                    <SelectItem key={status.value} value={status.value}>
                                      {status.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="whatsappGroupLink"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>WhatsApp Group Link</FormLabel>
                              <FormControl>
                                <Input placeholder="https://chat.whatsapp.com/..." {...field} data-testid="input-whatsapp-link" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-2">
                        <FormLabel>Tournament Banner Image</FormLabel>
                        {bannerPreview && (
                          <div className="relative aspect-video rounded-lg overflow-hidden mb-2">
                            <img src={bannerPreview} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const base64 = event.target?.result as string;
                                setBannerPreview(base64);
                                form.setValue("bannerImage", base64);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          data-testid="input-banner-image"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={createMutation.isPending}
                        data-testid="button-submit-tournament"
                      >
                        {createMutation.isPending ? "Creating..." : "Create Tournament"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : filteredTournaments.length > 0 ? (
            <div className="space-y-4">
              {filteredTournaments.map((tournament) => (
                <Card key={tournament.id} className="border-border/50" data-testid={`tournament-row-${tournament.id}`}>
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-display font-semibold text-lg">{tournament.title}</h3>
                          <Badge variant="secondary">{tournament.game}</Badge>
                          {tournament.status === "live" && (
                            <Badge className="bg-destructive text-destructive-foreground gap-1">
                              <Zap className="h-3 w-3" /> LIVE
                            </Badge>
                          )}
                          <Badge variant="outline" className="capitalize">
                            {tournament.status?.replace("_", " ")}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span>Entry: KES {tournament.entryFee?.toLocaleString()}</span>
                          <span>Prize: KES {tournament.prizePool?.toLocaleString()}</span>
                          <span>Participants: {tournament.currentParticipants}/{tournament.maxParticipants}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/tournaments/${tournament.slug}`}>
                          <Button variant="outline" size="sm" className="gap-1">
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="gap-1">
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Tournament</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{tournament.title}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate(tournament.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No Tournaments Found</h3>
              <p className="text-muted-foreground mb-4">Create your first tournament to get started</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Tournament
              </Button>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
