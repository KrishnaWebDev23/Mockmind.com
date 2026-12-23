import { LayoutDashboard, FileText, ChartColumnIncreasing, Settings, FileSearch, SlidersHorizontal, X, LogOut, Menu } from 'lucide-react'
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore'
import { supabase } from '../../lib/supabaseClient'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const navContainerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, x: -12 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: "easeOut" as const },
  },
};

type NavItem = {
  label: string;
  icon: LucideIcon;
  nav?: string;
  comingSoonDescription?: string;
};

type ComingSoonItem = {
  label: string;
  icon: LucideIcon;
  description: string;
};

const Sidebar = () => {
    const location = useLocation();
    const [active, setActive] = useState<string>(location.pathname);
    const [isOpen, setIsOpen] = useState(false);
    const [comingSoonItem, setComingSoonItem] = useState<ComingSoonItem | null>(null);
    const { user, clearUser } = useAuthStore();
    
    const navigate = useNavigate();
    const navItems: NavItem[] = [
        { label: 'Dashboard', icon: LayoutDashboard, nav: '/dashboard' },
        { label: 'Performance', icon: FileText, nav: '/performance' },
        {
          label: 'Resume Analyzer',
          icon: ChartColumnIncreasing,
          comingSoonDescription: 'Get personalized feedback on your resume and see how it aligns with the roles you want.',
        },
        {
          label: 'Settings',
          icon: Settings,
          comingSoonDescription: 'Manage your account, interview preferences, and other MockMind settings in one place.',
        },
    ]

    useEffect(() => {
      if (!comingSoonItem) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setComingSoonItem(null);
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [comingSoonItem]);

    const handleNavClick = (item: NavItem) => {
      setIsOpen(false);

      if (item.comingSoonDescription) {
        setComingSoonItem({
          label: item.label,
          icon: item.label === 'Settings' ? SlidersHorizontal : FileSearch,
          description: item.comingSoonDescription,
        });
        return;
      }

      if (item.nav) {
        setActive(item.nav);
        navigate(item.nav);
      }
    };
    
    const handleSignOut = async () => {
       await supabase.auth.signOut();
       clearUser();
       navigate('/');
    }

  return (
    <>
      {/* Mobile hamburger — only visible when drawer is closed, on small screens */}
      <button
        onClick={() => setIsOpen(true)}
        className='lg:hidden fixed top-4 left-4 z-30 text-white bg-black border border-white/20 rounded-lg p-2'
      >
        <Menu size={22} />
      </button>
      
      {/* Sidebar for small devices */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop — only on mobile when drawer is open */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsOpen(false)}
              className='lg:hidden fixed inset-0 bg-black/60 z-40'
            />

            {/* Sidebar itself — mobile drawer, animated */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: "easeOut" as const }}
              className='w-72 sm:w-80 h-dvh flex flex-col border-r border-white/20 bg-black fixed top-0 left-0 z-50 lg:hidden'
            >
              {/* Sidebar Logo */}
              <div className='flex justify-between items-center border-b border-white/20 px-5 py-4'>
                 <h1 className="text-xl font-medium text-white">MockMind</h1>
                 <X
                   onClick={() => setIsOpen(false)}
                   className='text-white cursor-pointer'
                   size={28}
                   strokeWidth={1}
                 />
              </div>
              {/* Sidebar Nav */}
              <motion.div
                variants={navContainerVariants}
                initial="hidden"
                animate="show"
                className='flex flex-col gap-2 py-6 px-5 border-b border-white/20'
              >
                 {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <motion.button
                        key={item.label}
                        variants={navItemVariants}
                        onClick={() => handleNavClick(item)}
                        className={`flex items-center gap-3 px-5 py-2 rounded-lg cursor-pointer
                          ${active === item.nav
                             ? 'bg-white text-black font-medium'
                             : 'text-zinc-300'
                          }`}
                      >
                         <Icon size={20} />
                         {item.label}
                      </motion.button>
                    )
                 })
                 }
              </motion.div>

              {/* Logout */}
              {/*  Sidebar ke bottom logout div mein */}
              <div className='mt-auto text-white flex justify-between items-center px-5 py-3 border-t border-white/20 pb-[calc(0.75rem+env(safe-area-inset-bottom))]'>
                 <div className='flex items-center gap-2 min-w-0'>
                    <span className='shrink-0 bg-white text-black font-medium text-lg rounded-full w-10 h-10 flex items-center justify-center'>
                      {!user?.username ? '...' : user?.username?.[0].toUpperCase()}
                    </span>
                    <span className='text-sm truncate'>
                      {!user?.username ? 'loading...' : user?.username}
                    </span>
                 </div>
                 <div
                   className='flex items-center gap-2 cursor-pointer shrink-0'
                   onClick={handleSignOut}
                  >
                    <LogOut size={20} />
                    <span className='text-sm hidden sm:inline'>Sign out</span>
                 </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Sidebar itself — desktop, always visible, no animation needed */}
      <div className='hidden shrink-0 bg-black lg:flex w-76 h-dvh flex-col border-r border-white/20'>
          {/* Sidebar Logo */}
          <div className='flex justify-between items-center border-b border-white/20 px-5 py-4'>
             <h1 className="text-xl font-medium text-white">MockMind</h1>
          </div>
          {/* Sidebar Nav Items */}
          <div className='flex flex-col gap-2 py-10 px-5 border-b border-white/20'>
             {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.label}
                    onClick={() => handleNavClick(item)}
                    className={`flex items-center gap-3 px-5 py-2 rounded-lg cursor-pointer
                      ${active === item.nav
                         ? 'bg-white text-black font-medium'
                         : 'text-zinc-300'
                      }`}
                  >
                     <Icon size={20} />
                     {item.label}
                  </button>
                )
             })
             }
          </div>
          {/* Logout */}
          <div className='mt-auto text-white flex justify-between items-center px-5 py-3 border-t border-white/20'>
             <div className='flex items-center gap-2 min-w-0'>
                <span className='shrink-0 bg-white text-black font-medium text-lg rounded-full w-10 h-10 flex items-center justify-center'>
                  {!user?.username ? '...' : user?.username?.[0].toUpperCase()}
                </span>
                <span className='text-sm truncate'>
                  {!user?.username ? 'loading...' : user?.username}
                </span>
             </div>
             <div
               className='flex items-center gap-2 cursor-pointer shrink-0'
               onClick={handleSignOut}
              >
                <LogOut size={20} />
                <span className='text-sm'>Sign out</span>
             </div>
          </div>
      </div>

      <AnimatePresence>
        {comingSoonItem && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Close coming soon dialog"
              onClick={() => setComingSoonItem(null)}
              className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-md"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="coming-soon-title"
              aria-describedby="coming-soon-description"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-6 text-white shadow-2xl shadow-black/50 sm:p-8"
            >
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setComingSoonItem(null)}
                className="absolute right-4 top-4 rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white">
                <comingSoonItem.icon size={22} />
              </div>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-white/40">
                Coming soon
              </p>
              <h2 id="coming-soon-title" className="mt-2 text-2xl font-semibold">
                {comingSoonItem.label}
              </h2>
              <p
                id="coming-soon-description"
                className="mt-3 text-sm leading-6 text-white/55"
              >
                {comingSoonItem.description}
              </p>
              <button
                type="button"
                onClick={() => setComingSoonItem(null)}
                className="mt-7 w-full rounded-xl bg-white px-4 py-3 text-sm font-medium text-black transition hover:bg-white/85"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Sidebar