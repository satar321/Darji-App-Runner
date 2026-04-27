import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import logoUrl from "@assets/Messenger_creation_9C8FD2C0-BB5B-43E9-BBF3-7584AF55100B_1777279289084.png";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <img src={logoUrl} alt="دارجي" className="h-10 w-10 object-contain" />
          <span className="font-bold text-xl text-primary">دارجي</span>
        </Link>
        
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium">{user?.firstName || 'مستخدم'}</span>
                <button 
                  onClick={logout}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  تسجيل الخروج
                </button>
              </div>
              <Link href="/admin">
                <Avatar className="h-9 w-9 border cursor-pointer hover:border-primary transition-colors">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {user?.firstName?.charAt(0) || 'م'}
                  </AvatarFallback>
                </Avatar>
              </Link>
            </div>
          ) : (
            <Link href="/login">
              <Button variant="outline" size="sm" className="text-sm">
                تسجيل دخول
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}