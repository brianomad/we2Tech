export const cookieCopy = {
  en: {
    title: 'Cookies & analytics',
    text:
      'We use Google Analytics to understand how visitors use this site. Nothing is loaded until you choose.',
    accept: 'Accept analytics',
    decline: 'Decline',
    privacy: 'Privacy Policy',
    settings: 'Cookie settings',
  },
  zh: {
    title: 'Cookie 與分析',
    text:
      '我們使用 Google Analytics 了解訪客如何使用本網站。在你作出選擇前，不會載入任何追蹤。',
    accept: '接受分析',
    decline: '拒絕',
    privacy: '私隱政策',
    settings: 'Cookie 設定',
  },
  'zh-cn': {
    title: 'Cookie 与分析',
    text:
      '我们使用 Google Analytics 了解访客如何使用本网站。在你做出选择前，不会加载任何追踪。',
    accept: '接受分析',
    decline: '拒绝',
    privacy: '隐私政策',
    settings: 'Cookie 设置',
  },
};

export function getCookieCopy(locale) {
  return cookieCopy[locale] || cookieCopy.en;
}
