import { Button } from "@/components/ui/button";
import { MessageSquare, Shield, Zap, Users, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg tracking-tight">Wavelink</span>
          </div>
          <a href="/api/login">
            <Button data-testid="button-login">
              Sign in
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </a>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-16">
        <div className="max-w-3xl mx-auto text-center py-24 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Shield className="w-3.5 h-3.5" />
            Secure & Private
          </div>

          <h1 className="text-5xl sm:text-6xl font-serif font-bold tracking-tight leading-[1.1]">
            Your private space
            <br />
            <span className="text-muted-foreground">for real conversations</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            A fast, real-time chat built for you and your crew.
            Create channels, share ideas, and stay connected — no noise, no ads, just your people.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="/api/login">
              <Button size="lg" data-testid="button-get-started">
                Get Started
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </a>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-primary" />
              Real-time messaging
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-primary" />
              Authenticated access
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary" />
              Channel-based chat
            </span>
          </div>
        </div>

        <div className="max-w-5xl w-full mx-auto pb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FeatureCard
              icon={<Zap className="w-5 h-5" />}
              title="Instant Delivery"
              description="Messages arrive in real-time over WebSockets. No refreshing, no polling — just instant communication."
            />
            <FeatureCard
              icon={<Users className="w-5 h-5" />}
              title="Organized Channels"
              description="Create dedicated channels for different topics, projects, or friend groups. Keep conversations focused."
            />
            <FeatureCard
              icon={<Shield className="w-5 h-5" />}
              title="Private by Default"
              description="Only authenticated users can access your chat space. Your conversations stay between you and your friends."
            />
          </div>
        </div>
      </main>

      <footer className="border-t py-6 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-sm text-muted-foreground flex-wrap">
          <span>Wavelink</span>
          <span>Built with WebSockets</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-md border bg-card p-6 space-y-3">
      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
