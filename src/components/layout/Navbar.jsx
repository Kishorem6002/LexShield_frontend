import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiBell, HiMenu } from 'react-icons/hi';
import useAuthStore from '../../store/authStore';
import useNotificationStore from '../../store/notificationStore';

function Navbar({ onMenuClick }) {
  const user        = useAuthStore((s) => s.user);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const navigate    = useNavigate();

  return (
    <header className="h-14 border-b border-lightGray bg-white
                       flex items-center justify-between
                       px-3 xs:px-4 sm:px-5 xl:px-6
                       shrink-0 pt-safe">
      {/* Left — hamburger on mobile/tablet, brand on mobile */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="xl:hidden min-h-touch min-w-touch flex items-center justify-center
                     text-graphite hover:text-primary transition-colors rounded-lg
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Open menu"
        >
          <HiMenu className="w-6 h-6" />
        </button>
        <span className="xl:hidden font-heading text-xl text-primary tracking-widest">CIVILITY</span>
        <p className="hidden xl:block text-fluid-sm text-gray-400 truncate">
          Welcome back,{' '}
          <span className="text-graphite font-semibold">{user?.username || '...'}</span>
        </p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={() => navigate('/notifications')}
          className="relative min-h-touch min-w-touch flex items-center justify-center
                     text-graphite hover:text-primary transition-colors rounded-lg
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Notifications"
        >
          <HiBell className="w-5 h-5 sm:w-6 sm:h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-primary text-white
                             text-[10px] w-4 h-4 rounded-full
                             flex items-center justify-center font-bold leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => navigate('/profile')}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-palePurple
                     flex items-center justify-center cursor-pointer shrink-0
                     hover:ring-2 hover:ring-primary transition-all
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Profile"
        >
          <span className="text-primary text-xs font-bold">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
