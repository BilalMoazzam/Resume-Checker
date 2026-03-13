'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CreateJob() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    required_skills: '',
    experience_requirements: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8000/api/jobs/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        router.push('/dashboard/jobs');
      } else {
        alert("Failed to create job.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Link href="/dashboard/jobs" className="inline-flex items-center gap-2 text-neutral-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Pipelines
        </Link>
        <h1 className="text-3xl font-bold text-white mb-2">Create New Role</h1>
        <p className="text-neutral-400">Define the job description and required skills to calibrate the AI scoring engine.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-300">Job Title</label>
            <input 
              required
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Senior Machine Learning Engineer"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-300">Job Description</label>
            <textarea 
              required
              rows={4}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Describe the role responsibilities..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-300">Required Skills (Comma separated)</label>
            <input 
              required
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Python, PyTorch, Docker, AWS"
              value={formData.required_skills}
              onChange={(e) => setFormData({...formData, required_skills: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-300">Experience Requirement</label>
            <input 
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. 5+ years"
              value={formData.experience_requirements}
              onChange={(e) => setFormData({...formData, experience_requirements: e.target.value})}
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 rounded-xl disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating Role...' : 'Save Job Role'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
