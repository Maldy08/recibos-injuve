import { getServerSession } from "next-auth/next";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { Header, Sidebar, PWAInstallPrompt, OfflineBanner } from "../components";

export default async function SirhLayout({
  children
}: {
  children: React.ReactNode;
}) {

  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login')
  }

  const user = session.user;
  const admin = user!.admin || 0;

  return (
    <div className="flex h-screen">
      <OfflineBanner />
      <Sidebar isAdmin={admin === 1} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="safe-area-inset-bottom mt-16 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
      <PWAInstallPrompt />
    </div>
  );
}
