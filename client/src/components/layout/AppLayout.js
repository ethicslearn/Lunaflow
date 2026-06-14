import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdHome, MdCalendarToday, MdBarChart, MdBook, MdSettings,
} from 'react-icons/md';
import { GiFlowerEmblem } from 'react-icons/gi';

const navItems = [
  { to: '/', icon: MdHome, label: 'Home' },
  { to: '/calendar', icon: MdCalendarToday, label: 'Calendar' },
  { to: '/tracker', icon: GiFlowerEmblem, label: 'Track', primary: true },
  { to: '/analytics', icon: MdBarChart, label: 'Insights' },
  { to: '/journal', icon: MdBook, label: 'Journal' },
];

export default function AppLayout() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: '#FFF7FB', paddingBottom: '5rem' }}>
      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50"
        style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(196,181,253,0.2)',
          boxShadow: '0 -4px 20px rgba(167,139,250,0.10)',
        }}>
        <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
          {navItems.map(({ to, icon: Icon, label, primary }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl transition-all ${
                  isActive ? 'text-purple-500' : 'text-gray-400'
                }`
              }>
              {({ isActive }) => (
                <>
                  {primary ? (
                    <motion.div
                      whileTap={{ scale: 0.92 }}
                      className={`p-3 rounded-2xl -mt-5 shadow-lg ${isActive ? 'scale-110' : ''}`}
                      style={{
                        background: isActive
                          ? 'linear-gradient(135deg, #A78BFA, #F9A8D4)'
                          : 'linear-gradient(135deg, #C4B5FD, #F9A8D4)',
                      }}>
                      <Icon size={22} color="white" />
                    </motion.div>
                  ) : (
                    <motion.div whileTap={{ scale: 0.85 }} className="flex flex-col items-center gap-0.5">
                      {isActive && (
                        <motion.div
                          layoutId="nav-indicator"
                          className="absolute -top-0.5 w-6 h-0.5 rounded-full"
                          style={{ background: '#A78BFA' }} />
                      )}
                      <Icon size={22} />
                    </motion.div>
                  )}
                  {!primary && (
                    <span className={`text-xs font-medium ${isActive ? 'text-purple-500' : 'text-gray-400'}`}>
                      {label}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
