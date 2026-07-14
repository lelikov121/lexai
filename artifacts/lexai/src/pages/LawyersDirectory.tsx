import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListLawyers } from "@workspace/api-client-react";
import { PracticeArea } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, MapPin, Star, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PRACTICE_AREAS = [
  { id: "all", label: "All Areas" },
  { id: PracticeArea.contracts, label: "Contracts" },
  { id: PracticeArea.intellectual_property, label: "IP" },
  { id: PracticeArea.employment, label: "Employment" },
  { id: PracticeArea.corporate_formation, label: "Formation" },
  { id: PracticeArea.compliance, label: "Compliance" },
  { id: PracticeArea.disputes, label: "Disputes" },
];

export default function LawyersDirectory() {
  const [search, setSearch] = useState("");
  const [area, setArea] = useState<PracticeArea | "all">("all");

  const queryParams: any = {};
  if (search) queryParams.search = search;
  if (area !== "all") queryParams.practiceArea = area;

  const { data: lawyers, isLoading } = useListLawyers(queryParams, {
    query: { queryKey: ['lawyers', search, area] }
  });

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Lawyer Directory</h1>
          <p className="text-muted-foreground">Browse verified legal professionals in our network.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, state, or keywords..." 
              className="pl-9 bg-card border-white/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64">
            <Select value={area} onValueChange={(val: any) => setArea(val)}>
              <SelectTrigger className="bg-card border-white/10">
                <SelectValue placeholder="Practice Area" />
              </SelectTrigger>
              <SelectContent>
                {PRACTICE_AREAS.map(pa => (
                  <SelectItem key={pa.id} value={pa.id}>{pa.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <Card key={i} className="bg-card/50 border-white/5 animate-pulse h-64" />
            ))}
          </div>
        ) : lawyers?.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            No lawyers found matching your criteria.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lawyers?.map(lawyer => (
              <Dialog key={lawyer.userId}>
                <DialogTrigger asChild>
                  <Card className="bg-card border-white/5 hover:border-primary/30 transition-colors cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <Avatar className="h-16 w-16 border-2 border-background shadow-sm group-hover:border-primary/50 transition-colors">
                          <AvatarImage src={lawyer.photoUrl || undefined} />
                          <AvatarFallback className="text-lg bg-white/5">{lawyer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        {lawyer.verified && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      
                      <h3 className="text-lg font-bold mb-1">{lawyer.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground gap-3 mb-4">
                        <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" />{lawyer.state}</span>
                        <span className="flex items-center"><Star className="h-3 w-3 mr-1 text-accent fill-accent" />{lawyer.ratingAvg.toFixed(1)}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-auto">
                        {lawyer.practiceAreas.slice(0, 3).map(pa => (
                          <Badge key={pa} variant="outline" className="text-[10px] bg-white/5 border-white/10">
                            {pa.replace('_', ' ')}
                          </Badge>
                        ))}
                        {lawyer.practiceAreas.length > 3 && (
                          <Badge variant="outline" className="text-[10px] bg-white/5 border-white/10">+{lawyer.practiceAreas.length - 3}</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                
                <DialogContent className="max-w-2xl bg-card border-white/10">
                  <DialogHeader>
                    <div className="flex items-center gap-4 mb-4">
                       <Avatar className="h-20 w-20 border-2 border-white/10">
                          <AvatarImage src={lawyer.photoUrl || undefined} />
                          <AvatarFallback className="text-2xl bg-white/5">{lawyer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <DialogTitle className="text-2xl">{lawyer.name}</DialogTitle>
                          <DialogDescription className="text-base mt-1 flex items-center gap-4">
                            <span><MapPin className="h-4 w-4 inline mr-1" />{lawyer.state}</span>
                            <span>{lawyer.yearsExperience} Years Exp.</span>
                          </DialogDescription>
                        </div>
                    </div>
                  </DialogHeader>
                  <div className="space-y-6 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                        <div className="text-sm text-muted-foreground mb-1">Hourly Rate</div>
                        <div className="font-semibold text-lg">${lawyer.rateMin} - ${lawyer.rateMax}</div>
                      </div>
                       <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                        <div className="text-sm text-muted-foreground mb-1">Rating</div>
                        <div className="font-semibold text-lg flex items-center gap-1">
                          <Star className="h-5 w-5 text-accent fill-accent" />
                          {lawyer.ratingAvg.toFixed(1)} / 5.0
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Practice Areas</h4>
                      <div className="flex flex-wrap gap-2">
                        {lawyer.practiceAreas.map(pa => (
                          <Badge key={pa} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{pa.replace('_', ' ')}</Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">About</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                        {lawyer.bio}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex justify-end">
                      <Button variant="accent">
                        Message directly (Coming soon)
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        )}

      </div>
    </AppLayout>
  );
}
