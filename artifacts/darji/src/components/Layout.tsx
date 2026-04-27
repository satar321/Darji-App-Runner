import { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import logoUrl from "@assets/Messenger_creation_9C8FD2C0-BB5B-43E9-BBF3-7584AF55100B_1777279289084.png";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background pb-16 md:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-no-repeat bg-center opacity-[0.04]"
        style={{
          backgroundImage: `url(${logoUrl})`,
          backgroundSize: "min(60vw, 360px) auto",
        }}
      />
      <Header />
      <main className="relative flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:px-6">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}