import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-neutral-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto relative">
         <div className="max-w-7xl mx-auto p-8 relative z-10">
           {children}
         </div>
      </main>
    </div>
  );
}
