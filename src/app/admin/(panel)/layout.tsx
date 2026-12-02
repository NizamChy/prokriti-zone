import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { signOut } from "../actions";
import { AdminNav, NavLinks } from "./admin-nav";
import { NavProgress } from "./nav-progress";
import { PendingButton } from "./pending-button";

async function Account() {
  const email = await requireAdmin();
  return (
    <form action={signOut} className="animate-fade flex items-center gap-3">
      <span className="hidden font-en text-sm text-muted sm:inline">{email}</span>
      <PendingButton
        icon={<LogOut className="size-4" />}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold transition-colors hover:border-gold"
      >
        লগআউট
      </PendingButton>
    </form>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-ui flex flex-1 flex-col">
      <Suspense>
        <NavProgress />
      </Suspense>
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/brand/logo.png" alt="প্রকৃতি জোন অ্যাডমিন" width={52} height={40} className="h-10 w-auto" />
          </Link>
          <Suspense fallback={<NavLinks />}>
            <AdminNav />
          </Suspense>
          <Link href="/" target="_blank" className="hidden items-center gap-1 text-sm text-muted hover:text-ink sm:inline-flex">
            সাইট দেখুন <ExternalLink className="size-3.5" />
          </Link>
          <div className="ml-auto">
            <Suspense>
              <Account />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
