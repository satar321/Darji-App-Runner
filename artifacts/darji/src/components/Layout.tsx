import { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background pb-16 md:pb-0">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:px-6">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}