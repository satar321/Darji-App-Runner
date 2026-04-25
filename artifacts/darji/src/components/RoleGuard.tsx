import { ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "./ui/button";
import { ShieldAlert, Loader2 } from "lucide-react";

interface RoleGuardProps {
  children: ReactNode;
  requireRole?: "owner" | "supervisor" | "owner|supervisor";
}

export function RoleGuard({ children, requireRole = "owner|supervisor" }: RoleGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">جاري التحقق من الصلاحيات...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  const hasRole = (() => {
    if (!user) return false;
    if (requireRole === "owner") return user.role === "owner";
    if (requireRole === "supervisor") return user.role === "supervisor";
    if (requireRole === "owner|supervisor") return user.role === "owner" || user.role === "supervisor";
    return false;
  })();

  if (!hasRole) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 p-4 text-center">
        <ShieldAlert className="h-16 w-16 text-destructive opacity-80" />
        <h2 className="text-2xl font-bold">عذراً، ليس لديك صلاحية للدخول</h2>
        <p className="text-muted-foreground max-w-md">
          هذه الصفحة مخصصة للمشرفين ومدراء النظام فقط. إذا كنت تعتقد أنك بحاجة إلى وصول، يرجى التواصل مع الإدارة.
        </p>
        <Button onClick={() => setLocation("/")} variant="outline" className="mt-4">
          العودة للرئيسية
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}