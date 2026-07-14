import { useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { useListMatches, useUpdateMatchStatus } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, MapPin, Star, ShieldAlert } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function FounderMatches() {
  const queryClient = useQueryClient();
  const { data: matches, isLoading } = useListMatches();
  const updateMatch = useUpdateMatchStatus();

  const handleUpdateStatus = async (id: number, status: 'accepted' | 'declined') => {
    try {
      await updateMatch.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: ['/api/matches'] });
    } catch (e) {
      console.error(e);
    }
  };

  const suggested = matches?.filter(m => m.status === 'suggested') || [];
  const accepted = matches?.filter(m => m.status === 'accepted') || [];

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-12">
        
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Your Matches</h1>
          <p className="text-muted-foreground">AI-curated attorneys based on your legal intakes.</p>
        </div>

        {/* Suggested Matches */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            New Suggestions ({suggested.length})
          </h2>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1,2].map(i => <div key={i} className="h-40 rounded-xl bg-white/5 animate-pulse" />)}
            </div>
          ) : suggested.length === 0 ? (
            <div className="p-12 rounded-xl border border-dashed border-white/10 text-center">
              <p className="text-muted-foreground">No pending suggestions. Start a new intake to get matches.</p>
              <Link href="/app/intake">
                <Button variant="outline" className="mt-4">Start Legal Intake</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {suggested.map(match => (
                <Card key={match.id} className="bg-card border-white/10 overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 flex flex-col items-end">
                    <div className="text-2xl font-black text-accent">{match.score}%</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Match</div>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-16 w-16 border-2 border-white/10">
                          <AvatarImage src={match.lawyer.photoUrl || undefined} />
                          <AvatarFallback className="text-lg bg-white/5">{match.lawyer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-lg font-bold">{match.lawyer.name}</h3>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" />{match.lawyer.state}</span>
                            <span className="flex items-center"><Star className="h-3 w-3 mr-1 text-accent fill-accent" />{match.lawyer.ratingAvg.toFixed(1)}</span>
                            <span>{match.lawyer.yearsExperience} Yrs Exp.</span>
                          </div>
                          <div className="mt-2 text-sm font-medium">
                            ${match.lawyer.rateMin} - ${match.lawyer.rateMax} / hr
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex-1 md:pr-16">
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {match.lawyer.bio}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-3">
                          {match.lawyer.practiceAreas.slice(0, 4).map(pa => (
                            <Badge key={pa} variant="secondary" className="text-xs bg-white/5 font-normal">
                              {pa.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-6 pt-6 border-t border-white/5">
                      <Button 
                        onClick={() => handleUpdateStatus(match.id, 'accepted')}
                        disabled={updateMatch.isPending}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept & Connect
                      </Button>
                      <Button 
                        onClick={() => handleUpdateStatus(match.id, 'declined')}
                        disabled={updateMatch.isPending}
                        variant="ghost" 
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Pass
                      </Button>
                      
                      {match.conversationId && (
                        <Link href={`/app/intake/${match.conversationId}`} className="ml-auto">
                          <Button variant="link" className="text-muted-foreground text-xs">View Original Intake</Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Accepted Matches */}
        {accepted.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-white/5">
            <h2 className="text-xl font-semibold">Active Engagements ({accepted.length})</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {accepted.map(match => (
                <Card key={match.id} className="bg-card/50 border-white/5">
                  <CardContent className="p-4 flex items-center gap-4">
                    <Avatar className="h-12 w-12 border border-white/10">
                      <AvatarImage src={match.lawyer.photoUrl || undefined} />
                      <AvatarFallback className="bg-white/5">{match.lawyer.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="font-semibold">{match.lawyer.name}</h4>
                      <p className="text-xs text-muted-foreground">${match.lawyer.rateMin}-${match.lawyer.rateMax}/hr</p>
                    </div>
                    <Button variant="secondary" size="sm">Message</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

      </div>
    </AppLayout>
  );
}
