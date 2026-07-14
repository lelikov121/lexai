import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Scale, Zap, CheckCircle, ArrowRight, Building2, Gavel } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="LexAI Logo" className="h-8 w-auto" />
            <span className="font-bold text-xl tracking-tight">LexAI</span>
          </Link>
          <nav className="hidden md:flex gap-6 items-center">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How it works</a>
            <a href="#for-lawyers" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">For Lawyers</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">Sign In</Link>
            <Link href="/sign-up" className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 glow-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 md:pt-36 md:pb-48 px-4 md:px-6 flex flex-col items-center text-center overflow-hidden">
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-4 backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
              The AI-Driven Legal Marketplace
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-balance leading-tight">
              Transform legal barriers into <br className="hidden md:block"/>
              <span className="text-gradient glow-text">the foundation for innovation</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              LexAI connects startup founders and small business owners with vetted attorneys through intelligent legal triage and matching. Stop guessing, start building.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/sign-up" className="h-12 w-full sm:w-auto px-8 inline-flex items-center justify-center rounded-md bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors glow-accent shadow-lg text-base">
                I'm a Founder
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/sign-up" className="h-12 w-full sm:w-auto px-8 inline-flex items-center justify-center rounded-md border border-white/10 bg-white/5 text-foreground font-medium hover:bg-white/10 transition-colors backdrop-blur-sm text-base">
                I'm a Lawyer
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-24 bg-card border-y border-white/5 relative z-10">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Legal counsel that moves at startup speed</h2>
              <p className="text-muted-foreground">We abstract away the friction of finding and engaging the right legal help.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-8 rounded-2xl bg-background/50 border border-white/5 hover:border-primary/30 transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI Legal Triage</h3>
                <p className="text-muted-foreground leading-relaxed">Describe your issue in plain English. Our AI analyzes your needs, assesses risk, and categorizes the practice area instantly.</p>
              </div>
              <div className="p-8 rounded-2xl bg-background/50 border border-white/5 hover:border-primary/30 transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-6 group-hover:bg-secondary/20 transition-colors">
                  <Shield className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Vetted Matches</h3>
                <p className="text-muted-foreground leading-relaxed">Get paired with top-tier, verified attorneys specializing in exactly what your startup needs right now.</p>
              </div>
              <div className="p-8 rounded-2xl bg-background/50 border border-white/5 hover:border-accent/30 transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-6 group-hover:bg-accent/20 transition-colors">
                  <Scale className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Transparent Engagement</h3>
                <p className="text-muted-foreground leading-relaxed">Review matched profiles, compare experience and rates, and engage directly with confidence.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Two-Sided Value Props */}
        <section id="how-it-works" className="py-24 px-4 md:px-6">
          <div className="container mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1 relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent blur-3xl -z-10 rounded-full" />
                <div className="rounded-2xl border border-white/10 bg-[#080B12] p-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mt-10 -mr-10" />
                  <div className="space-y-6 relative z-10">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                        <span className="font-bold text-primary">1</span>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-1">Chat with our AI Legal Assistant</h4>
                        <p className="text-sm text-muted-foreground">Explain your situation. "I need to give equity to my first employee" or "We received a cease and desist."</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                        <span className="font-bold text-primary">2</span>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-1">Get an instant Assessment</h4>
                        <p className="text-sm text-muted-foreground">The AI breaks down the risk level and tags the required legal expertise.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                        <span className="font-bold text-primary">3</span>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-1">Match & Connect</h4>
                        <p className="text-sm text-muted-foreground">View top attorneys matching your exact needs, budget, and industry. Accept a match to start.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="order-1 lg:order-2 space-y-6">
                <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-medium mb-2">
                  <Building2 className="h-4 w-4 mr-2" /> For Founders
                </div>
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Stop letting legal uncertainty slow you down.</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  You didn't start a company to spend weeks hunting for the right lawyer. LexAI acts as your intelligent intake process, translating your business problems into precise legal requirements and matching you with counsel who gets it.
                </p>
                <ul className="space-y-3">
                  {['No more blind Google searches', 'Understand your risk immediately', 'Connect with specialized experts'].map((item, i) => (
                    <li key={i} className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-5 w-5 text-primary mr-3 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* For Lawyers */}
        <section id="for-lawyers" className="py-24 bg-card border-y border-white/5">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-medium mb-2">
                  <Gavel className="h-4 w-4 mr-2" /> For Lawyers
                </div>
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight">High-intent leads, perfectly triaged.</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Stop wasting unbillable hours on discovery calls that go nowhere. LexAI delivers founders who already understand their legal needs and are ready to engage.
                </p>
                <ul className="space-y-3">
                  {['Pre-qualified startups', 'Detailed AI intake summaries provided', 'Build your practice efficiently'].map((item, i) => (
                    <li key={i} className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-5 w-5 text-accent mr-3 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4">
                  <Link href="/sign-up" className="h-11 px-6 inline-flex items-center justify-center rounded-md border border-white/20 bg-transparent text-foreground font-medium hover:bg-white/5 transition-colors">
                    Apply to Join Network
                  </Link>
                </div>
              </div>
              
              <div className="relative">
                 <div className="absolute inset-0 bg-gradient-to-bl from-accent/20 to-transparent blur-3xl -z-10 rounded-full" />
                 <div className="rounded-2xl border border-white/10 bg-[#080B12] p-8 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                      <div>
                        <h4 className="text-lg font-bold">New Lead: IP Assignment</h4>
                        <p className="text-sm text-muted-foreground">SaaS Startup • Pre-seed</p>
                      </div>
                      <Badge variant="accent" className="bg-accent/20 text-accent border-0">High Match</Badge>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Assessment</span>
                        <p className="text-sm mt-1">Founder needs standard IP assignment agreements for 3 initial contractors. Medium risk if delayed prior to fundraising.</p>
                      </div>
                      <div className="flex gap-2">
                        <span className="px-2 py-1 rounded bg-white/5 text-xs">Intellectual Property</span>
                        <span className="px-2 py-1 rounded bg-white/5 text-xs">Contracts</span>
                      </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-4 relative overflow-hidden flex flex-col items-center text-center">
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 relative z-10">Ready to solidify your foundation?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mb-10 relative z-10">
            Join the founders building the future with the right legal backing.
          </p>
          <Link href="/sign-up" className="relative z-10 h-14 px-8 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors glow-primary text-lg">
            Start Free AI Intake
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-background py-12">
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="LexAI Logo" className="h-6 w-auto grayscale opacity-50" />
            <span className="font-semibold text-muted-foreground">LexAI</span>
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} LexAI. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// A simple Badge fallback for Landing Page to avoid complex imports if not needed,
// but we have a Badge component! Let's import it correctly at the top.
import { Badge } from "@/components/ui/badge";
