import { Link } from "wouter";
import { format } from "date-fns";
import AppLayout from "@/components/layout/AppLayout";
import { useGetCurrentUser, useListIntakeConversations, useListMatches } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ArrowRight, Clock, ShieldAlert, Users } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export default function FounderHome() {
  const { data: user } = useGetCurrentUser();
  const { data: conversations, isLoading: convLoading } = useListIntakeConversations();
  const { data: matches, isLoading: matchesLoading } = useListMatches();

  const recentConversations = conversations?.slice(0, 3) || [];
  const pendingMatches = matches?.filter(m => m.status === 'suggested').slice(0, 3) || [];

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {user?.name?.split(' ')[0] || 'Founder'}</h1>
            <p className="text-muted-foreground">Manage your legal matters and attorney engagements.</p>
          </div>
          <Link href="/app/intake">
            <Button className="shrink-0 glow-primary">
              <MessageSquare className="mr-2 h-4 w-4" />
              New Legal Intake
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-card/50 border-white/5 shadow-none">
            <CardHeader className="pb-2">
              <CardDescription>Intakes Created</CardDescription>
              <CardTitle className="text-4xl">{conversations?.length || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/50 border-white/5 shadow-none">
            <CardHeader className="pb-2">
              <CardDescription>Pending Matches</CardDescription>
              <CardTitle className="text-4xl">{matches?.filter(m => m.status === 'suggested').length || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/50 border-white/5 shadow-none">
            <CardHeader className="pb-2">
              <CardDescription>Active Lawyers</CardDescription>
              <CardTitle className="text-4xl">{matches?.filter(m => m.status === 'accepted').length || 0}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Recent Intakes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent Intakes</h2>
            </div>
            
            {convLoading ? (
              <div className="space-y-3">
                {[1,2].map(i => <div key={i} className="h-24 rounded-lg bg-white/5 animate-pulse" />)}
              </div>
            ) : recentConversations.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-white/10 text-center flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">No legal matters yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Describe an issue to our AI to get started.</p>
                <Link href="/app/intake">
                  <Button variant="outline" size="sm">Start Intake</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentConversations.map(conv => (
                  <Link key={conv.id} href={`/app/intake/${conv.id}`}>
                    <div className="p-4 rounded-lg border border-white/5 bg-card/30 hover:bg-white/5 transition-colors group cursor-pointer">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {conv.title || "Untitled Intake"}
                        </h3>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </div>
                      <div className="flex items-center gap-3 mt-3 flex-wrap">
                        {conv.riskLevel && (
                          <Badge variant="outline" className={`text-xs border-0 ${conv.riskLevel === 'high' ? 'bg-destructive/20 text-destructive' : conv.riskLevel === 'medium' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            <ShieldAlert className="h-3 w-3 mr-1" />
                            {conv.riskLevel} risk
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {format(new Date(conv.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Pending Matches */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Suggested Lawyers</h2>
              <Link href="/app/matches" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            
            {matchesLoading ? (
              <div className="space-y-3">
                {[1,2].map(i => <div key={i} className="h-24 rounded-lg bg-white/5 animate-pulse" />)}
              </div>
            ) : pendingMatches.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-white/10 text-center flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Users className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">No pending matches</h3>
                <p className="text-sm text-muted-foreground">Complete an AI intake to get matched with attorneys.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingMatches.map(match => (
                  <div key={match.id} className="p-4 rounded-lg border border-white/5 bg-card/30 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Avatar className="h-10 w-10 border border-white/10">
                        <AvatarImage src={match.lawyer.photoUrl || undefined} />
                        <AvatarFallback>{match.lawyer.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium text-sm">{match.lawyer.name}</h4>
                        <p className="text-xs text-muted-foreground">{match.lawyer.state} • {match.lawyer.yearsExperience} yrs exp</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="text-xs text-right hidden sm:block">
                        <div className="font-semibold text-primary">{match.score}% Match</div>
                        <div className="text-muted-foreground">${match.lawyer.rateMin}-{match.lawyer.rateMax}/hr</div>
                      </div>
                      <Link href="/app/matches" className="w-full sm:w-auto">
                        <Button size="sm" variant="secondary" className="w-full sm:w-auto">Review</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </AppLayout>
  );
}

