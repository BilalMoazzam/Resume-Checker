'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Briefcase, FileText, Settings, LogOut, Users } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Job Pipelines', href: '/dashboard/jobs', icon: Briefcase },
  ];

  return (
    <div className="w-64 bg-neutral-900 border-r border-neutral-800 h-full flex flex-col p-4 shadow-xl z-20">
      <div className="flex items-center gap-3 px-2 py-4 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20 flex items-center justify-center">
          <Users size={18} className="text-white" />
        </div>
        <span className="font-bold text-white tracking-wide">ResumeAI</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400' 
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-blue-500' : ''} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 mt-4 border-t border-neutral-800">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium text-neutral-400 hover:text-red-400 hover:bg-red-500/10 text-left"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
