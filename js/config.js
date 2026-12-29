export const CONFIG = {
  appName: 'VodičákPro',
  storageKey: 'vodicakpro_state_v3',
  defaultRoute: 'domov',

  // Hlavné sekcie (bez katalógu autoškôl)
  routes: [
    { id: 'domov', label: 'Domov', mobile: true },
    { id: 'akademia', label: 'Akadémia', mobile: true },
    { id: 'garaz', label: 'Garáž', mobile: true },
    { id: 'testy', label: 'Testy', mobile: true },
    { id: 'vodic', label: 'Pre vodiča', mobile: false },
    { id: 'pro', label: 'PRO', mobile: false },
    { id: 'profil', label: 'Profil', mobile: false }
  ],

  // Oficiálne parametre elektronickej skúšky MV SR
  exam: {
    questionCount: 40,
    maxPoints: 100,
    passPoints: 90,
    timeMinutes: 30,
    dyslexiaMultiplier: 1.5
  },

  // Testovací aktivačný kód (po napojení platobnej brány nastaviť na null)
  demoPromoCode: 'PRO2026',

  // Externé odkazy (doplniť po napojení)
  links: {
    stripeMonthly: '#',
    stripeLifetime: '#',
    newsletterEndpoint: '',
    bugReportEndpoint: ''
  },

  // Vodičské ranky podľa XP
  ranks: [
    { minXp: 0, title: 'Chodec' },
    { minXp: 150, title: 'Žiak' },
    { minXp: 400, title: 'Rozjazdený' },
    { minXp: 800, title: 'Pripravený' },
    { minXp: 1400, title: 'Majster volantu' }
  ]
};
