export const CONFIG = {
  appName: 'VodičákPro',
  storageKey: 'vodicakpro_state_v3',
  defaultRoute: 'domov',

  routes: [
    { id: 'domov', label: 'Domov', mobile: true },
    { id: 'akademia', label: 'Akadémia', mobile: true },
    { id: 'garaz', label: 'Garáž', mobile: true },
    { id: 'testy', label: 'Testy', mobile: true },
    { id: 'vodic', label: 'Pre vodiča', mobile: false },
    { id: 'pro', label: 'PRO', mobile: false },
    { id: 'profil', label: 'Profil', mobile: false }
  ],

  heroImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&q=80&auto=format&fit=crop',

  exam: {
    questionCount: 40,
    maxPoints: 100,
    passPoints: 90,
    timeMinutes: 30,
    dyslexiaMultiplier: 1.5
  },

  demoPromoCode: 'PRO2026',

  links: {
    stripeMonthly: '#',
    stripeLifetime: '#',
    newsletterEndpoint: '',
    bugReportEndpoint: ''
  },

  ranks: [
    { minXp: 0, title: 'Chodec' },
    { minXp: 150, title: 'Žiak' },
    { minXp: 400, title: 'Rozjazdený' },
    { minXp: 800, title: 'Pripravený' },
    { minXp: 1400, title: 'Majster volantu' }
  ]
};
