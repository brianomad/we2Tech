export const eventsCopy = {
  en: {
    seoTitle: 'Hong Kong Tech Events & Meetups | we2Tech',
    seoDesc:
      'Upcoming technology events, conferences, workshops and meetups in Hong Kong — curated by we2Tech for founders, product managers and engineering teams.',
    eyebrow: 'Hong Kong Tech Calendar',
    title: 'Upcoming events',
    slogan:
      'Conferences, workshops and meetups worth your time in Hong Kong. Curated and kept current.',
    register: 'Register',
    free: 'Free',
    online: 'Online',
    venueTbc: 'Venue to be announced',
    empty: 'No upcoming events right now. Check back soon.',
    sourceLabel: 'Listed via',
  },
  zh: {
    seoTitle: '香港科技活動與聚會 | we2Tech',
    seoDesc:
      '由 we2Tech 整理的香港科技活動、會議、工作坊與聚會，適合創辦人、產品經理及工程團隊。',
    eyebrow: '香港科技日曆',
    title: '即將舉行的活動',
    slogan: '值得您抽空參與的香港會議、工作坊與聚會，持續更新。',
    register: '報名',
    free: '免費',
    online: '線上',
    venueTbc: '場地待公布',
    empty: '目前沒有即將舉行的活動，請稍後再查看。',
    sourceLabel: '資料來源',
  },
  'zh-cn': {
    seoTitle: '香港科技活动与聚会 | we2Tech',
    seoDesc:
      '由 we2Tech 整理的香港科技活动、会议、工作坊与聚会，适合创始人、产品经理及工程团队。',
    eyebrow: '香港科技日历',
    title: '即将举行的活动',
    slogan: '值得您抽空参与的香港会议、工作坊与聚会，持续更新。',
    register: '报名',
    free: '免费',
    online: '线上',
    venueTbc: '场地待公布',
    empty: '目前没有即将举行的活动，请稍后查看。',
    sourceLabel: '资料来源',
  },
};

export function getEventsCopy(locale) {
  return eventsCopy[locale] || eventsCopy.en;
}
