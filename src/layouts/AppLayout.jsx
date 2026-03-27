import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar     from '../components/layout/Sidebar';
import Navbar      from '../components/layout/Navbar';
import BottomNav   from '../components/layout/BottomNav';
import MobileDrawer from '../components/layout/MobileDrawer';
import useNotificationStore from '../store/notificationStore';

function AppLayout() {
  const fetchNotif = useNotificationStore((s) => s.fetch);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchNotif();
  }, [fetchNotif]);

  return (
    <div className="flex h-[100dvh] bg-white overflow-hidden overflow-x-safe">

      {/* Sidebar — visible xl+ */}
      <div className="hidden xl:flex xl:shrink-0">
        <Sidebar />
      </div>

      {/* Mobile drawer — visible below xl */}
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar onMenuClick={() => setDrawerOpen(true)} />

        <main className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin
                         px-3 xs:px-4 sm:px-5 xl:px-6
                         py-4 sm:py-5 xl:py-6
                         pb-[calc(4rem+env(safe-area-inset-bottom,0px))]
                         xl:pb-6">
          <Outlet />
        </main>

        {/* Bottom nav — visible below xl */}
        <div className="xl:hidden">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
