import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AppLayout from "@/components/layout/AppLayout";
import { useGetMyLawyerProfile, useUpdateMyLawyerProfile, useGetCurrentUser } from "@workspace/api-client-react";
import { PracticeArea } from "@workspace/api-client-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Inbox } from "lucide-react";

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

const updateSchema = z.object({
  barNumber: z.string().optional(),
  state: z.string().optional(),
  practiceAreas: z.array(z.nativeEnum(PracticeArea)).optional(),
  yearsExperience: z.coerce.number().min(0).optional(),
  rateMin: z.coerce.number().min(0).optional(),
  rateMax: z.coerce.number().min(0).optional(),
  bio: z.string().optional(),
});

export default function LawyerHome() {
  const { toast } = useToast();
  const { data: user } = useGetCurrentUser();
  const { data: profile, isLoading } = useGetMyLawyerProfile();
  const updateProfile = useUpdateMyLawyerProfile();

  const form = useForm<z.infer<typeof updateSchema>>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      barNumber: "",
      state: "",
      practiceAreas: [],
      yearsExperience: 0,
      rateMin: 0,
      rateMax: 0,
      bio: "",
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        // The API schema for LawyerSummary doesn't return barNumber, but we can update it.
        state: profile.state,
        practiceAreas: profile.practiceAreas,
        yearsExperience: profile.yearsExperience,
        rateMin: profile.rateMin,
        rateMax: profile.rateMax,
        bio: profile.bio,
      });
    }
  }, [profile, form]);

  const onSubmit = async (values: z.infer<typeof updateSchema>) => {
    try {
      await updateProfile.mutateAsync({ data: values });
      toast({
        title: "Profile Updated",
        description: "Your lawyer profile has been saved successfully.",
      });
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile.",
      });
    }
  };

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
        
        {/* Left Col: Incoming Leads (Placeholder) */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Lawyer Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>

          <Card className="bg-card border-white/10 shadow-2xl relative overflow-hidden h-96 flex flex-col items-center justify-center text-center p-8">
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent pointer-events-none" />
            <div className="h-20 w-20 rounded-full bg-accent/10 flex items-center justify-center mb-6 border border-accent/20">
              <Inbox className="h-10 w-10 text-accent" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Incoming Leads</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Your profile is active in the network. When founders complete AI intakes that match your practice areas and rates, leads will appear here.
            </p>
            <div className="mt-8 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-medium">
              Messaging & Inbox coming soon
            </div>
          </Card>
        </div>

        {/* Right Col: Edit Profile */}
        <div>
          <Card className="bg-card border-white/10 sticky top-10">
            <CardHeader>
              <CardTitle>Public Profile</CardTitle>
              <CardDescription>Update how founders see you in the directory.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 animate-pulse bg-white/5 rounded-md" />
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="state" render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                      </FormItem>
                    )} />
                    
                     <FormField control={form.control} name="practiceAreas" render={() => (
                      <FormItem>
                        <FormLabel>Practice Areas</FormLabel>
                        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                          {PRACTICE_AREAS.map((item) => (
                            <FormField
                              key={item.id}
                              control={form.control}
                              name="practiceAreas"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={item.id}
                                    className="flex flex-row items-center space-x-3 space-y-0"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item.id)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...(field.value || []), item.id])
                                            : field.onChange(
                                                field.value?.filter(
                                                  (value) => value !== item.id
                                                )
                                              )
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal cursor-pointer text-sm">
                                      {item.label}
                                    </FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                      </FormItem>
                    )} />

                    <div className="grid grid-cols-2 gap-4">
                       <FormField control={form.control} name="rateMin" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Rate</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="rateMax" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Rate</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={form.control} name="yearsExperience" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Years Experience</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="bio" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bio</FormLabel>
                        <FormControl><Textarea className="h-32" {...field} /></FormControl>
                      </FormItem>
                    )} />

                    <Button type="submit" className="w-full" disabled={updateProfile.isPending}>
                      {updateProfile.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </AppLayout>
  );
}
