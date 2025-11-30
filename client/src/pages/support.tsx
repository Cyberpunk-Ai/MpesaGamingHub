import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import {
  HelpCircle, Send, Clock, CheckCircle, MessageCircle,
  Plus, ChevronRight, AlertCircle, FileText
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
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
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SupportTicket } from "@shared/schema";
import { cn } from "@/lib/utils";

const ticketSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  category: z.string().min(1, "Select a category"),
  message: z.string().min(20, "Message must be at least 20 characters"),
});

type TicketFormData = z.infer<typeof ticketSchema>;

const categories = [
  { value: "payment", label: "Payment Issues" },
  { value: "tournament", label: "Tournament Issues" },
  { value: "account", label: "Account Issues" },
  { value: "other", label: "Other" },
];

const faqs = [
  {
    question: "How do I register for a tournament?",
    answer: "To register for a tournament, browse the available tournaments, click on one you want to join, and click 'Register Now'. Follow the M-Pesa payment instructions and submit your confirmation code. Once verified, you'll receive a WhatsApp group invite and join code."
  },
  {
    question: "How long does payment verification take?",
    answer: "Payment verification typically takes 5-15 minutes during business hours. Our team manually verifies each payment to ensure security. You'll receive a notification once your payment is approved."
  },
  {
    question: "What happens if my payment is rejected?",
    answer: "If your payment is rejected, you'll receive a notification with the reason. Common reasons include: incorrect amount, invalid confirmation code, or duplicate payment. You can submit a new payment or contact support for assistance."
  },
  {
    question: "How do I receive my winnings?",
    answer: "Tournament winnings are paid directly to your registered M-Pesa number within 24-48 hours after the tournament ends. Make sure your phone number is correct in your profile."
  },
  {
    question: "Can I get a refund after registering?",
    answer: "Refunds are available up to 24 hours before the tournament starts. After that, refunds are only given if the tournament is cancelled. Contact support to request a refund."
  },
];

export default function Support() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { data: tickets, isLoading } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
    enabled: !!user,
  });

  const form = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: "",
      category: "",
      message: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: TicketFormData) => {
      return apiRequest("POST", "/api/support/tickets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
      setCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Ticket Created",
        description: "We'll get back to you as soon as possible",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to create ticket",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TicketFormData) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to create a support ticket",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-warning/20 text-warning border-warning/30";
      case "in_progress": return "bg-primary/20 text-primary border-primary/30";
      case "resolved": return "bg-success/20 text-success border-success/30";
      case "closed": return "bg-muted text-muted-foreground border-muted-foreground/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
            <HelpCircle className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Help & Support</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Get help with your account, payments, or tournaments. Check our FAQs or create a support ticket.
          </p>
        </div>

        {/* Quick Contact */}
        <div className="grid sm:grid-cols-2 gap-4 mb-12">
          <Card className="border-border/50 hover:border-[#25D366]/50 transition-colors group">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-[#25D366]/10 flex items-center justify-center group-hover:bg-[#25D366]/20 transition-colors">
                <SiWhatsapp className="h-6 w-6 text-[#25D366]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">WhatsApp Support</h3>
                <p className="text-sm text-muted-foreground">Chat with us directly</p>
              </div>
              <a
                href="https://wa.me/254700000000?text=Hi! I need help with GHX Gaming"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" className="bg-[#25D366] hover:bg-[#22c55e]" data-testid="button-whatsapp-support">
                  Chat Now
                </Button>
              </a>
            </CardContent>
          </Card>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Card className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer group">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Create Ticket</h3>
                    <p className="text-sm text-muted-foreground">Submit a support request</p>
                  </div>
                  <Button size="sm" data-testid="button-create-ticket">
                    <Plus className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Support Ticket</DialogTitle>
                <DialogDescription>
                  Describe your issue and we'll get back to you soon
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="Brief description of your issue" {...field} data-testid="input-ticket-subject" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-ticket-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your issue in detail..."
                            className="resize-none min-h-[120px]"
                            {...field}
                            data-testid="input-ticket-message"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-ticket"
                  >
                    {createMutation.isPending ? (
                      "Submitting..."
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Ticket
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* My Tickets */}
        {user && (
          <Card className="mb-12 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-lg">My Tickets</CardTitle>
              {tickets && tickets.length > 0 && (
                <Badge variant="secondary">{tickets.length}</Badge>
              )}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : tickets && tickets.length > 0 ? (
                <div className="space-y-3">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between p-4 rounded-md bg-muted/30 border border-border/50"
                      data-testid={`ticket-${ticket.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium truncate">{ticket.subject}</p>
                          <Badge className={cn("text-xs", getStatusColor(ticket.status))}>
                            {ticket.status?.replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground capitalize">
                          {ticket.category} • {new Date(ticket.createdAt!).toLocaleDateString()}
                        </p>
                      </div>
                      {ticket.adminResponse && (
                        <div className="flex items-center gap-1 text-success">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-xs">Replied</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageCircle className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No support tickets yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* FAQs */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" />
              Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left" data-testid={`faq-question-${index}`}>
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
