import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  LayoutDashboard, CreditCard, Trophy, Users, MessageCircle,
  ShieldCheck, Check, X, Eye, Clock, AlertCircle, Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Payment, User, Tournament } from "@shared/schema";
import { cn } from "@/lib/utils";

interface PaymentWithDetails extends Payment {
  user: User;
  tournament: Tournament;
}

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/support", label: "Support", icon: MessageCircle },
];

export default function AdminPayments() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithDetails | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const { data: payments, isLoading } = useQuery<PaymentWithDetails[]>({
    queryKey: ["/api/admin/payments"],
    enabled: user?.role === "admin",
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, approved, reason }: { id: string; approved: boolean; reason?: string }) => {
      return apiRequest("POST", `/api/admin/payments/${id}/verify`, {
        status: approved ? "approved" : "rejected",
        rejectionReason: reason,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payments/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setSelectedPayment(null);
      setRejectionReason("");
      toast({
        title: variables.approved ? "Payment Approved" : "Payment Rejected",
        description: variables.approved 
          ? "User has been notified and added to the tournament" 
          : "User has been notified of the rejection",
      });
    },
    onError: (error) => {
      toast({
        title: "Verification Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const filteredPayments = payments?.filter((payment) => {
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    const matchesSearch = 
      payment.mpesaCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.user?.phone?.includes(searchQuery) ||
      payment.user?.username?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  }) || [];

  const handleApprove = (payment: PaymentWithDetails) => {
    verifyMutation.mutate({ id: payment.id, approved: true });
  };

  const handleReject = () => {
    if (!selectedPayment) return;
    verifyMutation.mutate({
      id: selectedPayment.id,
      approved: false,
      reason: rejectionReason,
    });
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <ShieldCheck className="h-12 w-12 mx-auto text-destructive mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access this page</p>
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
            <h1 className="font-display text-3xl font-bold">Payment Verification</h1>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search payments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-60"
                  data-testid="input-search-payments"
                />
              </div>
            </div>
          </div>

          <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mb-6">
            <TabsList>
              <TabsTrigger value="pending" className="gap-1" data-testid="tab-pending">
                <Clock className="h-3 w-3" />
                Pending
                <Badge variant="secondary" className="ml-1">
                  {payments?.filter(p => p.status === "pending").length || 0}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="approved" data-testid="tab-approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected" data-testid="tab-rejected">Rejected</TabsTrigger>
              <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            </TabsList>
          </Tabs>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : filteredPayments.length > 0 ? (
            <div className="space-y-4">
              {filteredPayments.map((payment) => (
                <Card 
                  key={payment.id} 
                  className={cn(
                    "border-border/50",
                    payment.status === "pending" && "border-warning/30"
                  )}
                  data-testid={`payment-card-${payment.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Payment Info */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="font-display font-bold text-xl">
                              KES {payment.amount?.toLocaleString()}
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
                          <span className="text-xs text-muted-foreground">
                            {new Date(payment.createdAt!).toLocaleString()}
                          </span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">User: </span>
                            <span className="font-medium">{payment.user?.username}</span>
                            <span className="text-muted-foreground ml-2">({payment.user?.phone})</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Tournament: </span>
                            <span className="font-medium">{payment.tournament?.title}</span>
                          </div>
                          {payment.mpesaCode && (
                            <div>
                              <span className="text-muted-foreground">M-Pesa Code: </span>
                              <code className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground">
                                {payment.mpesaCode}
                              </code>
                            </div>
                          )}
                          {payment.phoneUsed && (
                            <div>
                              <span className="text-muted-foreground">Phone Used: </span>
                              <span>{payment.phoneUsed}</span>
                            </div>
                          )}
                        </div>

                        {payment.rejectionReason && (
                          <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                            <p className="text-sm text-destructive">
                              <strong>Rejection Reason:</strong> {payment.rejectionReason}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      {payment.status === "pending" && (
                        <div className="flex lg:flex-col gap-2 lg:w-32">
                          <Button
                            className="flex-1 gap-2 bg-success hover:bg-success/90"
                            onClick={() => handleApprove(payment)}
                            disabled={verifyMutation.isPending}
                            data-testid={`button-approve-${payment.id}`}
                          >
                            <Check className="h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            variant="destructive"
                            className="flex-1 gap-2"
                            onClick={() => setSelectedPayment(payment)}
                            disabled={verifyMutation.isPending}
                            data-testid={`button-reject-${payment.id}`}
                          >
                            <X className="h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No Payments Found</h3>
              <p className="text-muted-foreground">
                {statusFilter === "pending" 
                  ? "All payments have been verified!"
                  : "No payments match your search criteria"}
              </p>
            </Card>
          )}
        </div>
      </main>

      {/* Rejection Dialog */}
      <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Payment</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this payment. The user will be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 rounded-md bg-muted">
              <p className="text-sm">
                <strong>Amount:</strong> KES {selectedPayment?.amount?.toLocaleString()}
              </p>
              <p className="text-sm">
                <strong>User:</strong> {selectedPayment?.user?.username}
              </p>
              <p className="text-sm">
                <strong>Code:</strong> {selectedPayment?.mpesaCode || "Screenshot"}
              </p>
            </div>
            <Textarea
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="min-h-[100px]"
              data-testid="input-rejection-reason"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setSelectedPayment(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleReject}
                disabled={!rejectionReason || verifyMutation.isPending}
                data-testid="button-confirm-reject"
              >
                {verifyMutation.isPending ? "Rejecting..." : "Reject Payment"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
