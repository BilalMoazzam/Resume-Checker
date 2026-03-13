'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Briefcase, Star, Trophy } from 'lucide-react';

export default function DashboardOverview() {
  const [stats, setStats] = useState({
    total_jobs: 0,
    total_candidates: 0,
    average_match_score: 0,
    shortlisted_candidates: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }

        const res = await fetch('http://localhost:8000/api/analytics/dashboard', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else if (res.status === 401) {
            window.location.href = '/login';
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const statCards = [
    { label: 'Active Jobs', value: stats.total_jobs, icon: Briefcase, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Candidates', value: stats.total_candidates, icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Avg. Match Score', value: `${stats.average_match_score}%`, icon: Star, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Shortlisted', value: stats.shortlisted_candidates, icon: Trophy, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  if (loading) return <div className="text-neutral-400">Loading metrics...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Workspace Overview</h1>
        <p className="text-neutral-400">Here's what's happening with your hiring pipelines today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden group"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl transition-opacity opacity-0 group-hover:opacity-100 ${stat.bg}`} />
            
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-sm font-medium text-neutral-400 mb-1">{stat.label}</p>
                <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Decorative empty state space */}
      <div className="mt-12 p-12 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center mb-4">
          <Briefcase className="text-neutral-500" size={24} />
        </div>
        <h3 className="text-xl font-medium text-white mb-2">Ready to hire?</h3>
        <p className="text-neutral-400 max-w-sm mb-6">Create a new job pipeline and start analyzing hundreds of resumes in seconds.</p>
      </div>
    </div>
  );
}
