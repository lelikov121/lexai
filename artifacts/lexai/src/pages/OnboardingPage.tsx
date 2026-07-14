import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetCurrentUser, useOnboardUser } from "@workspace/api-client-react";
import { PracticeArea, UserRole } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

const ROLE_OPTIONS = [
  { value: "founder", label: "Startup Founder / Small Business" },
  { value: "lawyer", label: "Attorney / Legal Counsel" }
] as const;

const PRACTICE_AREAS = [
  { id: PracticeArea.contracts, label: "Contracts" },
  { id: PracticeArea.intellectual_property, label: "Intellectual Property" },
  { id: PracticeArea.employment, label: "Employment" },
  { id: PracticeArea.corporate_formation, label: "Corporate Formation" },
  { id: PracticeArea.compliance, label: "Compliance" },
  { id: PracticeArea.disputes, label: "Disputes" },
  { id: PracticeArea.real_estate, label: "Real Estate" },
  { id: PracticeArea.tax, label: "Tax" },
  { id: PracticeArea.other, label: "Other" },
];

const founderSchema = z.object({
  name: z.string().min(2, "Name is required"),
  companyName: z.string().min(2, "Company name is required"),
  industry: z.string().min(2, "Industry is required"),
  stage: z.string().min(1, "Stage is required"),
  budgetMin: z.coerce.number().optional().nullable(),
  budgetMax: z.coerce.number().optional().nullable(),
});

const lawyerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  barNumber: z.string().min(2, "Bar number is required"),
  state: z.string().min(2, "State is required"),
  practiceAreas: z.array(z.nativeEnum(PracticeArea)).min(1, "Select at least one practice area"),
  yearsExperience: z.coerce.number().min(0),
  rateMin: z.coerce.number().min(0),
  rateMax: z.coerce.number().min(0),
  bio: z.string().min(10, "Bio must be at least 10 characters"),
});

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const [role, setRole] = useState<UserRole | null>(null);
  
  const { data: user, isLoading: userLoading } = useGetCurrentUser();
  const onboardUser = useOnboardUser();

  const founderForm = useForm<z.infer<typeof founderSchema>>({
    resolver: zodResolver(founderSchema),
    defaultValues: {
      name: user?.name || "",
      companyName: "",
      industry: "",
      stage: "Pre-seed",
      budgetMin: null,
      budgetMax: null,
    }
  });

  const lawyerForm = useForm<z.infer<typeof lawyerSchema>>({
    resolver: zodResolver(lawyerSchema),
    defaultValues: {
      name: user?.name || "",
      barNumber: "",
      state: "",
      practiceAreas: [],
      yearsExperience: 0,
      rateMin: 0,
      rateMax: 0,
      bio: "",
    }
  });

  if (userLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center" />;
  }

  // If already onboarded, redirect
  if (user?.role === 'founder') {
    setLocation("/app");
    return null;
  }
  if (user?.role === 'lawyer') {
    setLocation("/lawyer");
    return null;
  }

  const onFounderSubmit = async (values: z.infer<typeof founderSchema>) => {
    try {
      await onboardUser.mutateAsync({
        data: {
          role: "founder",
          name: values.name,
          founderProfile: {
            companyName: values.companyName,
            industry: values.industry,
            stage: values.stage,
            budgetMin: values.budgetMin,
            budgetMax: values.budgetMax
          }
        }
      });
      setLocation("/app");
    } catch (e) {
      console.error(e);
    }
  };

  const onLawyerSubmit = async (values: z.infer<typeof lawyerSchema>) => {
    try {
      await onboardUser.mutateAsync({
        data: {
          role: "lawyer",
          name: values.name,
          lawyerProfile: {
            barNumber: values.barNumber,
            state: values.state,
            practiceAreas: values.practiceAreas,
            yearsExperience: values.yearsExperience,
            rateMin: values.rateMin,
            rateMax: values.rateMax,
            bio: values.bio,
            photoUrl: null
          }
        }
      });
      setLocation("/lawyer");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background py-12 px-4 md:px-6 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <img src="/logo.svg" alt="LexAI" className="h-10 w-auto mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-2">Welcome to LexAI</h1>
          <p className="text-muted-foreground">Let's set up your profile to get started.</p>
        </div>

        {!role ? (
          <div className="grid sm:grid-cols-2 gap-6">
            <button 
              onClick={() => setRole("founder")}
              className="flex flex-col items-center justify-center p-8 rounded-xl border border-white/10 bg-card hover:border-primary/50 hover:bg-primary/5 transition-all text-left text-card-foreground group"
            >
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">I am a Founder</h3>
              <p className="text-sm text-muted-foreground text-center">I am looking for legal assistance for my business.</p>
            </button>
            <button 
              onClick={() => setRole("lawyer")}
              className="flex flex-col items-center justify-center p-8 rounded-xl border border-white/10 bg-card hover:border-accent/50 hover:bg-accent/5 transition-all text-left text-card-foreground group"
            >
              <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">I am a Lawyer</h3>
              <p className="text-sm text-muted-foreground text-center">I want to join the network to find qualified clients.</p>
            </button>
          </div>
        ) : (
          <Card className="border-white/10 bg-card shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-secondary" />
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <button onClick={() => setRole(null)} className="text-muted-foreground hover:text-foreground text-sm">
                  ← Back
                </button>
              </div>
              <CardTitle>Complete your {role === 'founder' ? 'Founder' : 'Lawyer'} Profile</CardTitle>
              <CardDescription>Tell us a bit about yourself.</CardDescription>
            </CardHeader>
            <CardContent>
              {role === 'founder' ? (
                <Form {...founderForm}>
                  <form onSubmit={founderForm.handleSubmit(onFounderSubmit)} className="space-y-6">
                    <FormField control={founderForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={founderForm.control} name="companyName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name</FormLabel>
                          <FormControl><Input placeholder="Acme Inc." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={founderForm.control} name="industry" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Industry</FormLabel>
                          <FormControl><Input placeholder="SaaS, FinTech, etc." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={founderForm.control} name="stage" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stage</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select stage" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Idea">Idea</SelectItem>
                              <SelectItem value="Pre-seed">Pre-seed</SelectItem>
                              <SelectItem value="Seed">Seed</SelectItem>
                              <SelectItem value="Series A">Series A</SelectItem>
                              <SelectItem value="Series B+">Series B+</SelectItem>
                              <SelectItem value="Small Business">Small Business</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <Button type="submit" className="w-full" disabled={onboardUser.isPending}>
                      {onboardUser.isPending ? "Saving..." : "Complete Setup"}
                    </Button>
                  </form>
                </Form>
              ) : (
                <Form {...lawyerForm}>
                  <form onSubmit={lawyerForm.handleSubmit(onLawyerSubmit)} className="space-y-6">
                    <FormField control={lawyerForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl><Input placeholder="John Smith, Esq." {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={lawyerForm.control} name="barNumber" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bar Number</FormLabel>
                          <FormControl><Input placeholder="e.g. 123456" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={lawyerForm.control} name="state" render={({ field }) => (
                        <FormItem>
                          <FormLabel>State of Practice</FormLabel>
                          <FormControl><Input placeholder="CA, NY, etc." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    
                    <FormField control={lawyerForm.control} name="practiceAreas" render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Practice Areas</FormLabel>
                          <FormDescription>Select all that apply.</FormDescription>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {PRACTICE_AREAS.map((item) => (
                            <FormField
                              key={item.id}
                              control={lawyerForm.control}
                              name="practiceAreas"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={item.id}
                                    className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-white/5 p-3 hover:bg-white/5 transition-colors"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, item.id])
                                            : field.onChange(
                                                field.value?.filter(
                                                  (value) => value !== item.id
                                                )
                                              )
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal cursor-pointer w-full">
                                      {item.label}
                                    </FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="grid grid-cols-3 gap-4">
                      <FormField control={lawyerForm.control} name="yearsExperience" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Years Exp.</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={lawyerForm.control} name="rateMin" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Rate ($/hr)</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={lawyerForm.control} name="rateMax" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Rate ($/hr)</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={lawyerForm.control} name="bio" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Professional Bio</FormLabel>
                        <FormControl><Textarea placeholder="Describe your experience and focus..." className="h-24" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <Button type="submit" className="w-full" variant="accent" disabled={onboardUser.isPending}>
                      {onboardUser.isPending ? "Saving..." : "Submit Application"}
                    </Button>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
