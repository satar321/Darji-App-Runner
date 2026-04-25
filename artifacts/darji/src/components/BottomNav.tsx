import { Link, useLocation } from "wouter";
import { Home, Wrench, AlertTriangle, Shield } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();
  const { user } = useAuth();

  const links = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/mechanics", label: "الدليل", icon: Wrench },
    { href: "/report", label: "بلاغ", icon: AlertTriangle },
  ];

  if (user && (user.role === 'owner' || user.role === 'supervisor')) {
    links.push({ href: "/admin", label: "الإدارة", icon: Shield });
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t pb-safe">
      <div className="flex items-center justify-around h-16 px-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href || (link.href !== '/' && location.startsWith(link.href));
          
          return (
            <Link key={link.href} href={link.href}>
              <div className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-xs transition-colors",
                isActive ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"
              )}>
                <Icon className={cn("h-5 w-5", isActive && "fill-primary/20")} />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}