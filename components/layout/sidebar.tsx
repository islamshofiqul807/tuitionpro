"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, ClipboardCheck, DollarSign, FileText, BookOpen, Settings, LogOut, GraduationCap, Sparkles } from "lucide-react";
import { cn } from "@/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/utils";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME } from "@/lib/constants";

const navItems = [
  { label: "Dashboard", label_bn: "ড্যাশবোর্ড", href: "/dashboard", icon: LayoutDashboard },
  { label: "Students", label_bn: "শিক্ষার্থী", href: "/students", icon: Users },
  { label: "Attendance", label_bn: "উপস্থিতি", href: "/attendance", icon: ClipboardCheck },
  { label: "Fees", label_bn: "ফি", href: "/fees", icon: DollarSign },
  { label: "Exams", label_bn: "পরীক্ষা", href: "/exams", icon: FileText },
  { label: "Batches", label_bn: "ব্যাচ", href: "/batches", icon: GraduationCap },
  { label: "Settings", label_bn: "সেটিংস", href: "/settings", icon: Settings },
];

interface SidebarProps {
  user: { name: string; email: string; center_name: string; plan: string; };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-2 border-b px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm truncate">{APP_NAME}</p>
          <p className="text-[10px] text-muted-foreground truncate">{user.center_name}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}>
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.label}</span>
              <span className="ml-auto text-[10px] opacity-60">{item.label_bn}</span>
            </Link>
          );
        })}
      </nav>

      {user.plan === "free" && (
        <div className="mx-3 mb-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary">Upgrade to Pro</span>
          </div>
          <p className="text-[11px] text-muted-foreground mb-2">Unlimited students & SMS alerts</p>
          <Button size="sm" className="w-full h-7 text-xs">Upgrade — ৳999/month</Button>
        </div>
      )}

      <div className="border-t p-3">
        <div className="flex items-center gap-3 p-2 rounded-md">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="h-8 w-8 text-muted-foreground hover:text-destructive" title="Logout">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="px-4 pb-3 text-center">
        <p className="text-[10px] text-muted-foreground">Built by Shafiqul Islam Fahim © 2026</p>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t bg-card md:hidden">
      {navItems.slice(0, 5).map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} className={cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
            <Icon className="h-5 w-5" />
            {item.label_bn}
          </Link>
        );
      })}
    </nav>
  );
}
