'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden bg-gradient-to-b from-neutral-950 to-neutral-900">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl w-full space-y-8 text-center relative z-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-blue-400 mb-8 z-10">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          Enterprise Resume Intelligence
        </div>

        <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-white mb-6">
          Hire Smarter,<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">Not Harder.</span>
        </h1>
        
        <p className="text-xl text-neutral-400 max-w-2xl mx-auto mb-12">
          Automate screening, rank hundreds of candidates instantly, and find the perfect match with advanced zero-cost AI models. 
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/login">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors shadow-lg shadow-blue-600/20"
            >
              Start Screening Now
            </motion.button>
          </Link>
          <Link href="/register">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors border border-white/10"
            >
              Create Workspace
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
