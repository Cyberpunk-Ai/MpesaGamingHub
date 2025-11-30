import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, CheckCircle, AlertCircle, Smartphone, Copy, Check } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Tournament } from "@shared/schema";

const paymentSchema = z.object({
  mpesaCode: z.string().optional(),
  phoneUsed: z.string().optional(),
  teamName: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentModalProps {
  tournament: Tournament;
  open: boolean;
  onClose: () => void;
}

const PAYBILL_NUMBER = "247247";
const ACCOUNT_NUMBER = "GHX-GAMING";

export function PaymentModal({ tournament, open, onClose }: PaymentModalProps) {
  const [step, setStep] = useState<"instructions" | "verify" | "success">("instructions");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedPaybill, setCopiedPaybill] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const { toast } = useToast();

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      mpesaCode: "",
      phoneUsed: "",
      teamName: "",
    },
  });

  const copyToClipboard = async (text: string, type: "paybill" | "account") => {
    await navigator.clipboard.writeText(text);
    if (type === "paybill") {
      setCopiedPaybill(true);
      setTimeout(() => setCopiedPaybill(false), 2000);
    } else {
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    }
    toast({
      title: "Copied!",
      description: `${type === "paybill" ? "Paybill number" : "Account number"} copied to clipboard`,
    });
  };

  const onSubmit = async (data: PaymentFormData) => {
    if (!data.mpesaCode) {
      toast({
        title: "Error",
        description: "Please enter your M-Pesa confirmation code",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/registrations", {
        tournamentId: tournament.id,
        mpesaCode: data.mpesaCode,
        phoneUsed: data.phoneUsed,
        teamName: data.teamName,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/registrations/my"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", tournament.slug] });
      
      setStep("success");
      toast({
        title: "Registration Submitted!",
        description: "Your payment is being verified. You'll receive a WhatsApp message once approved.",
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep("instructions");
    form.reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {step === "success" ? "Registration Submitted!" : `Register for ${tournament.title}`}
          </DialogTitle>
          <DialogDescription>
            {step === "instructions" && "Follow the steps below to complete your registration"}
            {step === "verify" && "Enter your payment details for verification"}
            {step === "success" && "Your payment is being verified"}
          </DialogDescription>
        </DialogHeader>

        {step === "instructions" && (
          <div className="space-y-4">
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Entry Fee</span>
                  <span className="font-display font-bold text-lg text-primary">
                    KES {tournament.entryFee?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Prize Pool</span>
                  <span className="font-display font-bold text-cyan-400">
                    KES {tournament.prizePool?.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-primary" />
                M-Pesa Payment Instructions
              </h4>
              
              <ol className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">1</span>
                  <span>Go to M-Pesa on your phone and select <strong>Lipa na M-Pesa</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">2</span>
                  <span>Select <strong>Pay Bill</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">3</span>
                  <div className="flex-1">
                    <span>Enter Business Number: </span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="bg-muted px-2 py-1 rounded font-mono text-foreground">{PAYBILL_NUMBER}</code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => copyToClipboard(PAYBILL_NUMBER, "paybill")}
                        data-testid="button-copy-paybill"
                      >
                        {copiedPaybill ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">4</span>
                  <div className="flex-1">
                    <span>Enter Account Number: </span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="bg-muted px-2 py-1 rounded font-mono text-foreground">{ACCOUNT_NUMBER}</code>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => copyToClipboard(ACCOUNT_NUMBER, "account")}
                        data-testid="button-copy-account"
                      >
                        {copiedAccount ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">5</span>
                  <span>Enter Amount: <strong>KES {tournament.entryFee?.toLocaleString()}</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">6</span>
                  <span>Enter your M-Pesa PIN and confirm</span>
                </li>
              </ol>
            </div>

            <Button 
              className="w-full" 
              onClick={() => setStep("verify")}
              data-testid="button-already-paid"
            >
              I've Made the Payment
            </Button>
          </div>
        )}

        {step === "verify" && (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mpesaCode">M-Pesa Confirmation Code *</Label>
              <Input
                id="mpesaCode"
                placeholder="e.g., QJK2XXXXX"
                className="font-mono uppercase"
                {...form.register("mpesaCode")}
                data-testid="input-mpesa-code"
              />
              <p className="text-xs text-muted-foreground">
                Enter the confirmation code from your M-Pesa message
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneUsed">Phone Number Used (Optional)</Label>
              <Input
                id="phoneUsed"
                placeholder="e.g., 0712345678"
                {...form.register("phoneUsed")}
                data-testid="input-phone-used"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamName">Team Name (Optional)</Label>
              <Input
                id="teamName"
                placeholder="e.g., Team Legends"
                {...form.register("teamName")}
                data-testid="input-team-name"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setStep("instructions")}
              >
                Back
              </Button>
              <Button 
                type="submit" 
                className="flex-1"
                disabled={isSubmitting}
                data-testid="button-submit-payment"
              >
                {isSubmitting ? "Submitting..." : "Submit for Verification"}
              </Button>
            </div>
          </form>
        )}

        {step === "success" && (
          <div className="text-center space-y-4 py-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-semibold text-lg">Payment Submitted Successfully!</h3>
              <p className="text-sm text-muted-foreground">
                Our team will verify your payment within 5-15 minutes. Once verified, you'll receive:
              </p>
            </div>
            <Card className="border-success/30 bg-success/5">
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <SiWhatsapp className="h-4 w-4 text-[#25D366]" />
                  <span>WhatsApp group invite link</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <span>Tournament join code</span>
                </div>
              </CardContent>
            </Card>
            <Button onClick={handleClose} className="w-full" data-testid="button-done">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
