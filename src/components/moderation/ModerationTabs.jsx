import React from 'react';
import { NavLink } from 'react-router-dom';
import { MODERATION_NAV } from '../../constants/navigation';

function ModerationTabs() {
  return (
    <div className="flex gap-1.5 xs:gap-2 flex-wrap" role="tablist">
      {MODERATION_NAV.map(({ label, path }) => (
        <NavLink
          key={path}
          to={path}
          role="tab"
          className={({ isActive }) =>
            `px-3 py-2 xs:px-4 rounded-lg text-fluid-sm font-medium border
             transition-all duration-150 min-h-touch flex items-center
             ${isActive
               ? 'bg-primary text-white border-primary'
               : 'border-lightGray text-graphite hover:border-primary hover:text-primary'
             }`
          }
        >
          {label}
        </NavLink>
      ))}
    </div>
  );
}

export default ModerationTabs;
