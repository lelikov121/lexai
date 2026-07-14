import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";

import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useGetCurrentUser } from "@workspace/api-client-react";

// Pages
import NotFound from '@/pages/not-found';
import LandingPage from '@/pages/LandingPage';
import OnboardingPage from '@/pages/OnboardingPage';
import FounderHome from '@/pages/FounderHome';
import IntakeChat from '@/pages/IntakeChat';
import LawyersDirectory from '@/pages/LawyersDirectory';
import FounderMatches from '@/pages/FounderMatches';
import LawyerHome from '@/pages/LawyerHome';

const queryClient = new QueryClient();

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(185 85% 45%)",
    colorForeground: "hsl(210 20% 98%)",
    colorMutedForeground: "hsl(210 10% 60%)",
    colorDanger: "hsl(0 84% 60%)",
    colorBackground: "hsl(222 47% 9%)",
    colorInput: "hsl(222 47% 18%)",
    colorInputForeground: "hsl(210 20% 98%)",
    colorNeutral: "hsl(222 47% 15%)",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#080B12] rounded-2xl w-[440px] max-w-full overflow-hidden border border-[#141C2C]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-foreground font-semibold",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButtonText: "text-foreground",
    formFieldLabel: "text-foreground font-medium",
    footerActionLink: "text-primary hover:text-primary/80",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
    identityPreviewEditButton: "text-primary hover:text-primary/80",
    formFieldSuccessText: "text-primary",
    alertText: "text-destructive-foreground",
    logoBox: "mb-4",
    logoImage: "h-12 w-auto",
    socialButtonsBlockButton: "border-[#141C2C] hover:bg-[#141C2C] text-foreground",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-semibold",
    formFieldInput: "bg-[#141C2C] border-[#1e293b] text-foreground",
    footerAction: "bg-transparent",
    dividerLine: "bg-[#1e293b]",
    alert: "bg-destructive/20 border border-destructive text-destructive",
    otpCodeFieldInput: "bg-[#141C2C] border-[#1e293b] text-foreground",
    formFieldRow: "mb-4",
    main: "w-full",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function HomeRedirect() {
  const { isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { data: user, isLoading: userLoading } = useGetCurrentUser({ query: { enabled: !!isSignedIn, queryKey: ['/api/users/me'] } });

  if (!clerkLoaded) return <div className="min-h-screen bg-background flex items-center justify-center" />;
  
  if (!isSignedIn) {
    return <LandingPage />;
  }

  if (userLoading) return <div className="min-h-screen bg-background flex items-center justify-center" />;

  if (!user || !user.role) {
    return <Redirect to="/onboarding" />;
  }

  if (user.role === 'founder') {
    return <Redirect to="/app" />;
  }

  if (user.role === 'lawyer') {
    return <Redirect to="/lawyer" />;
  }

  return <Redirect to="/app" />;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { data: user, isLoading: userLoading } = useGetCurrentUser({ query: { enabled: !!isSignedIn, queryKey: ['/api/users/me'] } });

  if (!clerkLoaded || (isSignedIn && userLoading)) {
    return <div className="min-h-screen bg-background flex items-center justify-center" />;
  }

  if (!isSignedIn) {
    return <Redirect to="/sign-in" />;
  }

  if (allowedRoles && user && user.role && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to access LexAI",
          },
        },
        signUp: {
          start: {
            title: "Join LexAI",
            subtitle: "Transform legal barriers into innovation",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          
          <Route path="/onboarding" component={() => <ProtectedRoute component={OnboardingPage} />} />
          <Route path="/app" component={() => <ProtectedRoute component={FounderHome} allowedRoles={['founder']} />} />
          <Route path="/app/intake" component={() => <ProtectedRoute component={IntakeChat} allowedRoles={['founder']} />} />
          <Route path="/app/intake/:id" component={() => <ProtectedRoute component={IntakeChat} allowedRoles={['founder']} />} />
          <Route path="/app/lawyers" component={() => <ProtectedRoute component={LawyersDirectory} allowedRoles={['founder']} />} />
          <Route path="/app/matches" component={() => <ProtectedRoute component={FounderMatches} allowedRoles={['founder']} />} />
          
          <Route path="/lawyer" component={() => <ProtectedRoute component={LawyerHome} allowedRoles={['lawyer']} />} />

          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
