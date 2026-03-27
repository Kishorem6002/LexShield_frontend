import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_LINKS } from '../../constants/navigation';
import useAuthStore from '../../store/authStore';
import { HiLogout, HiX, HiShieldCheck } from 'react-icons/hi';

function MobileDrawer({ open, onClose }) {
  const logout = useAuthStore((s) => s.logout);
  const user   = useAuthStore((s) => s.user);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`xl:hidden fixed inset-0 bg-neutralDark/50 z-40 transition-opacity duration-300
                    ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={`xl:hidden fixed top-0 left-0 h-full z-50
                    w-[min(280px,85vw)] bg-white border-r border-lightGray
                    flex flex-col py-5 px-4
                    transition-transform duration-300 ease-in-out
                    ${open ? 'translate-x-0' : '-translate-x-full'}`}
        aria-label="Navigation drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-heading text-2xl text-primary tracking-widest">CIVILITY</h1>
          <button
            onClick={onClose}
            className="min-h-touch min-w-touch flex items-center justify-center
                       text-graphite hover:text-primary rounded-lg transition-colors
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Close menu"
          >
            <HiX className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        {user && (
          <div className="flex items-center gap-3 mb-5 px-1 pb-4 border-b border-lightGray">
            <div className="w-9 h-9 rounded-full bg-palePurple flex items-center justify-center shrink-0">
              <span className="text-primary text-sm font-bold">{user.username?.[0]?.toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <p className="text-fluid-sm font-semibold text-graphite truncate">{user.username}</p>
              <p className="text-fluid-xs text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin">
          {NAV_LINKS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}

        {user?.is_admin && (
          <NavLink
            to="/admin/dashboard"
            onClick={onClose}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
            }
          >
            <HiShieldCheck className="w-5 h-5 shrink-0" />
            <span className="truncate">Admin Panel</span>
          </NavLink>
        )}
        </nav>

        {/* Logout */}
        <button
          onClick={() => { logout(); onClose(); }}
          className="nav-item nav-item-inactive mt-3 w-full border-t border-lightGray pt-3"
        >
          <HiLogout className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}

export default MobileDrawer;
