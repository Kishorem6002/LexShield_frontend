import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import GuestRoute    from './GuestRoute';
import AdminRoute    from './AdminRoute';
import AppLayout     from '../layouts/AppLayout';

import LoginPage            from '../pages/auth/LoginPage';
import RegisterPage         from '../pages/auth/RegisterPage';
import AdminLoginPage       from '../pages/auth/AdminLoginPage';
import DashboardPage        from '../pages/dashboard/DashboardPage';
import AdminDashboardPage   from '../pages/dashboard/AdminDashboardPage';
import FeedPage             from '../pages/posts/FeedPage';
import CreatePostPage       from '../pages/posts/CreatePostPage';
import ProfilePage          from '../pages/profile/ProfilePage';
import UserProfilePage      from '../pages/profile/UserProfilePage';
import NotificationsPage    from '../pages/notifications/NotificationsPage';
import TextModerationPage   from '../pages/moderation/TextModerationPage';
import ImageModerationPage  from '../pages/moderation/ImageModerationPage';
import VideoModerationPage  from '../pages/moderation/VideoModerationPage';
import NotFoundPage         from '../pages/NotFoundPage';


function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/feed" replace />} />
      <Route path="/login"       element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register"    element={<GuestRoute><RegisterPage /></GuestRoute>} />

      {/* Admin login — standalone page, no AppLayout */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin dashboard — protected by AdminRoute, no AppLayout (own full-screen UI) */}
      <Route
        path="/admin/dashboard"
        element={<AdminRoute><AdminDashboardPage /></AdminRoute>}
      />

      {/* Regular protected routes — wrapped in AppLayout */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/feed"              element={<FeedPage />} />
        <Route path="/dashboard"         element={<DashboardPage />} />
        <Route path="/posts/create"      element={<CreatePostPage />} />
        <Route path="/profile"           element={<ProfilePage />} />
        <Route path="/profile/:username" element={<UserProfilePage />} />
        <Route path="/notifications"     element={<NotificationsPage />} />
        <Route path="/moderation/text"   element={<TextModerationPage />} />
        <Route path="/moderation/image"  element={<ImageModerationPage />} />
        <Route path="/moderation/video"  element={<VideoModerationPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
