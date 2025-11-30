import { Link } from "wouter";
import { Trophy, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background pointer-events-none" />
      
      <Card className="max-w-md w-full p-8 text-center relative z-10 border-border/50">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-6">
          <Trophy className="h-8 w-8 text-primary" />
        </div>
        
        <h1 className="font-display text-6xl font-bold text-gradient mb-4">404</h1>
        <h2 className="font-display text-xl font-semibold mb-2">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">
          Looks like this page got eliminated from the tournament. Let's get you back to the action!
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button className="gap-2" data-testid="button-go-home">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Button variant="outline" onClick={() => window.history.back()} className="gap-2" data-testid="button-go-back">
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
        </div>
      </Card>
    </div>
  );
}
