import React from 'react';
import { NavLink } from 'react-router-dom';
import { HiHome, HiPlusCircle, HiShieldCheck, HiBell, HiUser } from 'react-icons/hi';
import useNotificationStore from '../../store/notificationStore';

const BOTTOM_LINKS = [
  { path: '/feed',             icon: HiHome,         label: 'Feed' },
  { path: '/posts/create',     icon: HiPlusCircle,   label: 'Post' },
  { path: '/moderation/text',  icon: HiShieldCheck,  label: 'Moderate' },
  { path: '/notifications',    icon: HiBell,         label: 'Alerts' },
  { path: '/profile',          icon: HiUser,         label: 'Profile' },
];

function BottomNav() {
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  return (
    <nav className="border-t border-lightGray bg-white
                    flex items-stretch
                    pb-safe
                    safe-bottom">
      {BOTTOM_LINKS.map(({ path, icon: Icon, label }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            `bottom-nav-item ${isActive ? 'text-primary' : 'text-gray-400'}`
          }
        >
          <div className="relative">
            <Icon className="w-5 h-5 xs:w-6 xs:h-6" />
            {label === 'Alerts' && unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-white
                               text-[9px] w-3.5 h-3.5 rounded-full
                               flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] xs:text-fluid-xs leading-tight">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;
