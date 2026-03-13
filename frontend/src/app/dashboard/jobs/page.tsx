'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Briefcase, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Job {
  id: number;
  title: string;
  description: string;
  required_skills: string;
  created_at: string;
}

export default function JobsPipeline() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch('http://localhost:8000/api/jobs/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setJobs(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Job Pipelines</h1>
          <p className="text-neutral-400">Manage your open roles and candidate folders.</p>
        </div>
        <Link href="/dashboard/jobs/new">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            <Plus size={20} />
            Create Job Role
          </motion.button>
        </Link>
      </div>

      {loading ? (
        <div className="text-neutral-500">Loading pipelines...</div>
      ) : jobs.length === 0 ? (
        <div className="p-12 border border-dashed border-neutral-800 rounded-2xl text-center">
          <Briefcase className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">No active jobs</h3>
          <p className="text-neutral-400">Create your first job role to start evaluating resumes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {jobs.map((job, i) => (
            <Link key={job.id} href={`/dashboard/jobs/${job.id}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-neutral-900 border border-neutral-800 hover:border-blue-500/50 rounded-2xl p-6 transition-colors group cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Briefcase size={24} />
                  </div>
                  <ChevronRight className="text-neutral-600 group-hover:text-blue-400 transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{job.title}</h3>
                <p className="text-sm text-neutral-400 line-clamp-2 mb-4">
                  {job.description}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300">
                    {new Date(job.created_at).toLocaleDateString()}
                  </span>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
