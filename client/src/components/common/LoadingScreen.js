import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(160deg, #FFF7FB 0%, #F3E8FF 100%)' }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="text-5xl mb-4">
        🌙
      </motion.div>
      <p className="font-display text-xl text-purple-400 font-semibold">LunaFlow</p>
      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-sm text-gray-400 mt-2">
        Loading your wellness data...
      </motion.div>
    </div>
  );
}
