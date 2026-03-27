import {
  HiHome, HiPlusCircle, HiShieldCheck, HiUser,
  HiBell, HiChartBar,
} from 'react-icons/hi';

export const NAV_LINKS = [
  { label: 'Feed',          path: '/feed',               icon: HiHome },
  { label: 'Create Post',   path: '/posts/create',       icon: HiPlusCircle },
  { label: 'Moderation',    path: '/moderation/text',    icon: HiShieldCheck },
  { label: 'Analytics',     path: '/dashboard',          icon: HiChartBar },
  { label: 'Notifications', path: '/notifications',      icon: HiBell },
  { label: 'Profile',       path: '/profile',            icon: HiUser },
];

export const MODERATION_NAV = [
  { label: 'Text',  path: '/moderation/text' },
  { label: 'Image', path: '/moderation/image' },
  { label: 'Video', path: '/moderation/video' },
];
