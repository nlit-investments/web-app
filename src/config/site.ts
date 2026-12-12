export interface SiteConfig {
  name: string;
  description: string;
  url: string;
  ogImage: string;
  links: {
    github: string;
    docs: string;
    appStore: string;
    playStore: string;
  };
  navigation: {
    main: { title: string; href: string; disabled?: boolean }[];
    sidebar: { title: string; href: string; icon: string }[];
    sidebarAdmin: { title: string; href: string; icon: string }[];
  };
}

export const siteConfig: SiteConfig = {
  name: 'No Mind Long-term Investment Tracker',
  description:
    'A calm tracker for long-term investment plans, orders, and capital allocation — without the noise of short-term trading.',
  url: 'https://example.com',
  ogImage: 'https://example.com/icons/icon-512.png',
  links: {
    github: 'https://github.com/example/nlit-frontend',
    docs: 'https://example.com/docs',
    appStore: 'https://apps.apple.com/us/app/example-app/id0000000000',
    playStore: 'https://play.google.com/store/apps/details?id=com.example.nlit',
  },
  navigation: {
    main: [
      // { title: 'Overview', href: '/' },
      // { title: 'Dashboard', href: '/dashboard' },
      // { title: 'API Health', href: '/api/health' },
    ],
    sidebar: [
      { title: 'Plans', href: '/plans', icon: 'FolderKanban' },
      { title: 'Orders', href: '/orders', icon: 'ReceiptText' },
    ],
    sidebarAdmin: [
      { title: 'Overview', href: '/dashboard', icon: 'LayoutDashboard' },
      { title: 'Plans', href: '/plans', icon: 'FolderKanban' },
      { title: 'Orders', href: '/orders', icon: 'ReceiptText' },
      { title: 'Analytics', href: '/dashboard/analytics', icon: 'BarChart3' },
      { title: 'Users & Roles', href: '/dashboard/users', icon: 'Users' },
      { title: 'Settings', href: '/dashboard/settings', icon: 'Settings' },
    ],
  },
};
