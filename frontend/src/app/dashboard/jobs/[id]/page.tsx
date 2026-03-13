'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RefreshCw, Award, AlertTriangle, UserCheck } from 'lucide-react';
import Link from 'next/link';
import UploadDropzone from '@/components/UploadDropzone';

export default function JobDashboard({ params }: { params: { id: string } }) {
  const [job, setJob] = useState<any>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const [jobRes, candRes] = await Promise.all([
        fetch(`http://localhost:8000/api/jobs/${params.id}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`http://localhost:8000/api/jobs/${params.id}/candidates`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      if (jobRes.ok) setJob(await jobRes.json());
      if (candRes.ok) setCandidates(await candRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
    // Poll for candidate updates every 10 seconds since processing is background
    const interval = setInterval(fetchJobDetails, 10000);
    return () => clearInterval(interval);
  }, [params.id]);

  if (loading) return <div className="text-neutral-500">Loading Pipeline Data...</div>;
  if (!job) return <div>Job Not Found</div>;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-start">
        <div>
          <Link href="/dashboard/jobs" className="inline-flex items-center gap-2 text-neutral-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to Pipelines
          </Link>
          <div className="flex items-center gap-4 mb-2">
             <h1 className="text-3xl font-bold text-white">{job.title}</h1>
             <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-medium border border-blue-500/20">
               {candidates.length} Profiles
             </span>
          </div>
          <p className="text-neutral-400 max-w-2xl">{job.description}</p>
        </div>
        
        <button onClick={fetchJobDetails} className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl hover:bg-neutral-800 hover:text-blue-400 transition-colors hidden md:block">
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Upload & Stats */}
        <div className="space-y-6">
          <UploadDropzone jobId={job.id} onUploadSuccess={fetchJobDetails} />
          
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
             <h3 className="font-bold text-white mb-4">Pipeline Stats</h3>
             <div className="space-y-4">
               <div>
                 <p className="text-sm text-neutral-400 mb-1">Top Score</p>
                 <p className="text-2xl font-bold text-emerald-400">
                   {candidates.length > 0 ? `${Math.round(candidates[0].match_score)}%` : '0%'}
                 </p>
               </div>
               <div className="pt-4 border-t border-neutral-800">
                 <p className="text-sm text-neutral-400 mb-1">Shortlisted</p>
                 <p className="text-2xl font-bold text-blue-400">
                   {candidates.filter(c => c.recommendation === 'Shortlist').length}
                 </p>
               </div>
             </div>
          </div>
        </div>

        {/* Right Col: Candidate Table */}
        <div className="lg:col-span-2">
           <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 h-[800px] flex flex-col">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-white">Ranked Candidates</h3>
               <span className="text-sm text-neutral-400">Sorted by AI Match Score</span>
             </div>

             <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
               {candidates.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-center">
                    <UserCheck className="w-12 h-12 text-neutral-600 mb-4" />
                    <p className="font-medium text-white mb-1">Waiting for candidates</p>
                    <p className="text-sm text-neutral-400">Upload resumes to see rankings here.</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {candidates.map((cand, i) => (
                      <motion.div 
                        key={cand.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-neutral-950 border border-neutral-800 hover:border-blue-500/50 rounded-xl p-5 transition-colors relative overflow-hidden group"
                      >
                         {/* Rank Number */}
                         <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-blue-500/10 to-transparent flex items-start justify-end p-3 pointer-events-none">
                            <span className="text-xl font-bold text-blue-500/30 group-hover:text-blue-500/80 transition-colors">#{i + 1}</span>
                         </div>
                         
                         <div className="flex justify-between items-start mb-4 relative z-10">
                           <div>
                             <h4 className="text-lg font-bold text-white mb-1">{cand.name}</h4>
                             <p className="text-sm text-neutral-400">{cand.years_of_experience} years exp • Extracted Formats</p>
                           </div>
                           
                           <div className="text-right">
                             <div className="flex items-center gap-2 justify-end">
                                <span className={`text-2xl font-black ${
                                  cand.match_score >= 80 ? 'text-emerald-400' :
                                  cand.match_score >= 50 ? 'text-amber-400' : 'text-red-400'
                                }`}>
                                   {Math.round(cand.match_score)}%
                                </span>
                             </div>
                             <span className="text-xs uppercase tracking-wider font-bold text-neutral-500">Match Rate</span>
                           </div>
                         </div>

                         <div className="space-y-3 relative z-10">
                           {/* Skills block */}
                           <div>
                             <p className="text-xs font-semibold text-neutral-500 mb-2 uppercase tracking-wide">Key Skills</p>
                             <div className="flex flex-wrap gap-2">
                               {cand.skills && JSON.parse(cand.skills).slice(0, 5).map((skill: string, j: number) => (
                                 <span key={j} className="text-xs font-medium px-2 py-1 rounded bg-neutral-800 text-neutral-300">
                                   {skill}
                                 </span>
                               ))}
                               {cand.skills && JSON.parse(cand.skills).length > 5 && (
                                  <span className="text-xs font-medium px-2 py-1 rounded bg-neutral-800/50 text-neutral-500">+{JSON.parse(cand.skills).length - 5} more</span>
                               )}
                             </div>
                           </div>
                           
                           {/* AI Summary block */}
                           <div className="grid grid-cols-2 gap-4 pt-4 mt-4 border-t border-neutral-800/50">
                              <div>
                                <div className="flex items-center gap-1 text-emerald-400 mb-1">
                                  <Award size={14} /> <span className="text-xs font-bold uppercase tracking-wide">Strengths</span>
                                </div>
                                <p className="text-sm text-neutral-300 line-clamp-2">{cand.strengths}</p>
                              </div>
                              <div>
                                <div className="flex items-center gap-1 text-amber-500 mb-1">
                                  <AlertTriangle size={14} /> <span className="text-xs font-bold uppercase tracking-wide">Considerations</span>
                                </div>
                                <p className="text-sm text-neutral-300 line-clamp-2">{cand.weaknesses}</p>
                              </div>
                           </div>

                           <div className="pt-4 flex justify-between items-center">
                              <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                                cand.recommendation === 'Shortlist' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                cand.recommendation === 'Consider' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                'bg-red-500/10 text-red-400 border border-red-500/20'
                              }`}>
                                {cand.recommendation}
                              </span>
                              
                              <button className="text-sm text-blue-400 font-medium hover:underline">
                                View Full Profile
                              </button>
                           </div>
                         </div>
                      </motion.div>
                   ))}
                 </div>
               )}
             </div>
           </div>
        </div>

      </div>
    </div>
  );
}
