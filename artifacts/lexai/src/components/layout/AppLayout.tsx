import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { useGetCurrentUser } from "@workspace/api-client-react";
import { LayoutDashboard, MessageSquare, Users, History, LogOut, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();
  const { data: dbUser } = useGetCurrentUser();

  const isLawyer = dbUser?.role === 'lawyer';

  const founderNav = [
    { name: "Dashboard", href: "/app", icon: LayoutDashboard },
    { name: "Legal Intake", href: "/app/intake", icon: MessageSquare },
    { name: "My Matches", href: "/app/matches", icon: CheckCircle },
    { name: "Lawyer Directory", href: "/app/lawyers", icon: Users },
  ];

  const lawyerNav = [
    { name: "Dashboard", href: "/lawyer", icon: LayoutDashboard },
  ];

  const navItems = isLawyer ? lawyerNav : founderNav;

  return (
    <div className="flex min-h-[100dvh] bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-card/50 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-white/5">
          <Link href={isLawyer ? "/lawyer" : "/app"} className="flex items-center gap-2">
            <img src="/logo.svg" alt="LexAI" className="h-6 w-auto" />
            <span className="font-bold tracking-tight">LexAI</span>
          </Link>
        </div>
        
        <div className="p-4 flex-1">
          <div className="space-y-1 mb-8">
            <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Menu</p>
            {navItems.map((item) => {
              const active = location === item.href || (item.href !== '/app' && item.href !== '/lawyer' && location.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}>
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <Avatar className="h-9 w-9 border border-white/10">
              <AvatarImage src={clerkUser?.imageUrl} />
              <AvatarFallback className="bg-primary/20 text-primary">{dbUser?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{dbUser?.name}</span>
              <span className="text-xs text-muted-foreground capitalize">{dbUser?.role}</span>
            </div>
          </div>
          <button onClick={() => signOut({ redirectUrl: "/" })} className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="h-16 flex items-center justify-between px-4 border-b border-white/5 bg-background md:hidden">
          <Link href={isLawyer ? "/lawyer" : "/app"} className="flex items-center gap-2">
            <img src="/logo.svg" alt="LexAI" className="h-6 w-auto" />
            <span className="font-bold tracking-tight">LexAI</span>
          </Link>
          <button onClick={() => signOut({ redirectUrl: "/" })} className="text-sm text-muted-foreground">Sign out</button>
        </header>

        <div className="flex-1 overflow-auto bg-background/50">
          {children}
        </div>
      </main>
    </div>
  );
}
