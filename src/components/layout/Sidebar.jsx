import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_LINKS } from '../../constants/navigation';
import useAuthStore from '../../store/authStore';
import { HiLogout, HiShieldCheck } from 'react-icons/hi';

function Sidebar() {
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="w-16 2xl:w-60 bg-white border-r border-lightGray
                      flex flex-col py-5 px-2 2xl:px-4 shrink-0 h-full">
      {/* Brand */}
      <div className="mb-6 px-1 2xl:px-2 flex items-center justify-center 2xl:justify-start">
        <span className="font-heading text-2xl 2xl:text-3xl text-primary tracking-widest">
          <span className="hidden 2xl:inline">CIVILITY</span>
          <span className="2xl:hidden">C</span>
        </span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {NAV_LINKS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={label}
            className={({ isActive }) =>
              `nav-item justify-center 2xl:justify-start ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="hidden 2xl:inline truncate">{label}</span>
          </NavLink>
        ))}

        {user?.is_admin && (
          <NavLink
            to="/admin/dashboard"
            title="Admin Dashboard"
            className={({ isActive }) =>
              `nav-item justify-center 2xl:justify-start ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`
            }
          >
            <HiShieldCheck className="w-5 h-5 shrink-0" />
            <span className="hidden 2xl:inline truncate">Admin Panel</span>
          </NavLink>
        )}
      </nav>

      {/* Logout */}
      <button
        onClick={logout}
        title="Logout"
        className="nav-item nav-item-inactive justify-center 2xl:justify-start mt-2 w-full"
      >
        <HiLogout className="w-5 h-5 shrink-0" />
        <span className="hidden 2xl:inline">Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;
