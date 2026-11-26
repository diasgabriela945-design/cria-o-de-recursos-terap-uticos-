import { BottomNav } from "@/components/BottomNav";

/** Estrutura de todas as telas internas (depois do login). */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh md:pl-56">
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))] md:px-8 md:pb-10">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
