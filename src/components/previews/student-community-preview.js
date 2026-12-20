/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const C = {
  bg: '#f5f6fa',
  ink: '#1f2430',
  muted: '#687080',
  accent: '#f2994a',
  accentDark: '#c66a12',
  yellow: '#ffd166',
  border: '#e5e8f0',
  card: '#ffffff',
  blue: '#4a90e2',
};

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const UNIVERSITIES = [
  { id: 'hku', name: { en: 'HKU', zh: '港大', 'zh-cn': '港大' } },
  { id: 'cuhk', name: { en: 'CUHK', zh: '中大', 'zh-cn': '中大' } },
  { id: 'polyu', name: { en: 'PolyU', zh: '理大', 'zh-cn': '理大' } },
];

const POSTS = [
  { id: 1, tag: { en: 'Campus', zh: '校園', 'zh-cn': '校园' }, title: { en: 'Library study rooms open 24/7 during exams', zh: '考試期間圖書館自修室 24 小時開放', 'zh-cn': '考试期间图书馆自习室 24 小时开放' }, meta: { en: '12 min ago · 48 likes', zh: '12 分鐘前 · 48 個讚', 'zh-cn': '12 分钟前 · 48 个赞' }, icon: '📚' },
  { id: 2, tag: { en: 'Events', zh: '活動', 'zh-cn': '活动' }, title: { en: 'Overseas exchange info night — sign up now', zh: '海外交流資訊夜——現正報名', 'zh-cn': '海外交流资讯夜——现正报名' }, meta: { en: '2 hours ago · 31 likes', zh: '2 小時前 · 31 個讚', 'zh-cn': '2 小时前 · 31 个赞' }, icon: '✈️' },
  { id: 3, tag: { en: 'Offers', zh: '優惠', 'zh-cn': '优惠' }, title: { en: 'Student discount week: 20% off stationery', zh: '學生優惠週：文具八折', 'zh-cn': '学生优惠周：文具八折' }, meta: { en: 'Yesterday · 76 likes', zh: '昨天 · 76 個讚', 'zh-cn': '昨天 · 76 个赞' }, icon: '🎒' },
];

const EVENTS = [
  { id: 'exchange', title: { en: 'Overseas Exchange Info Night', zh: '海外交流資訊夜', 'zh-cn': '海外交流资讯夜' }, date: { en: 'Thu 19 · 19:00', zh: '週四 19 日 · 19:00', 'zh-cn': '周四 19 日 · 19:00' }, venue: { en: 'Main Building · Room 201', zh: '本部大樓 · 201 室', 'zh-cn': '本部大楼 · 201 室' }, spots: 18, icon: '✈️' },
  { id: 'career', title: { en: 'Career Fair 2027', zh: '2027 職業博覽', 'zh-cn': '2027 职业博览会' }, date: { en: 'Fri 27 · 10:00', zh: '週五 27 日 · 10:00', 'zh-cn': '周五 27 日 · 10:00' }, venue: { en: 'Sports Centre', zh: '體育中心', 'zh-cn': '体育中心' }, spots: 42, icon: '💼' },
  { id: 'hack', title: { en: 'Campus Hackathon', zh: '校園黑客松', 'zh-cn': '校园黑客松' }, date: { en: 'Sat 28 · 09:30', zh: '週六 28 日 · 09:30', 'zh-cn': '周六 28 日 · 09:30' }, venue: { en: 'Innovation Hub', zh: '創新中心', 'zh-cn': '创新中心' }, spots: 9, icon: '💻' },
];

const OFFERS = [
  { id: 'stationery', title: { en: '20% off stationery', zh: '文具八折', 'zh-cn': '文具八折' }, shop: { en: 'Campus Bookstore', zh: '校園書店', 'zh-cn': '校园书店' }, code: 'STUDY20', icon: '✏️' },
  { id: 'coffee', title: { en: 'HK$20 student coffee', zh: 'HK$20 學生咖啡', 'zh-cn': 'HK$20 学生咖啡' }, shop: { en: 'Bean & Brew', zh: 'Bean & Brew', 'zh-cn': 'Bean & Brew' }, code: 'CAMPUS20', icon: '☕' },
  { id: 'gym', title: { en: '2-for-1 gym day pass', zh: '健身日票買一送一', 'zh-cn': '健身日票买一送一' }, shop: { en: 'Campus Fitness', zh: '校園健身中心', 'zh-cn': '校园健身中心' }, code: 'GYM2FOR1', icon: '🏋️' },
];

const txt = (value, locale) => value[locale] || value.en;

export default function StudentCommunityPreview({ locale = 'en' }) {
  const [uni, setUni] = useState('hku');
  const [tab, setTab] = useState('home'); // home | events | offers | profile
  const [joined, setJoined] = useState([]);
  const [saved, setSaved] = useState([]);

  const toggleJoined = (id) => {
    setJoined((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  };
  const toggleSaved = (id) => {
    setSaved((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  };

  return (
    <Box sx={styles.outer}>
      <Box sx={styles.phone}>
        <Box sx={styles.header}>
          <Box sx={styles.headerTop}>
            <Text sx={styles.brand}>
              <span aria-hidden="true">🎓</span> Uninfo
            </Text>
            <Box sx={styles.uniRow}>
              {UNIVERSITIES.map((item) => (
                <button key={item.id} type="button" sx={uni === item.id ? styles.uniChipActive : styles.uniChip} onClick={() => setUni(item.id)}>
                  {txt(item.name, locale)}
                </button>
              ))}
            </Box>
          </Box>
          <Text sx={styles.headerSub}>{L(locale, 'Campus feed · Events · Student offers', '校園資訊 · 活動 · 學生優惠', '校园资讯 · 活动 · 学生优惠')}</Text>
        </Box>

        <Box sx={styles.content}>
          {tab === 'home' ? (
            <Box>
              <Box sx={styles.welcomeCard}>
                <Text sx={styles.welcomeTitle}>{L(locale, 'Latest on campus', '校園最新動態', '校园最新动态')}</Text>
                <Text sx={styles.welcomeSub}>{L(locale, 'Personalised for', '為你篩選：', '为你筛选：')} {txt(UNIVERSITIES.find((u) => u.id === uni).name, locale)}</Text>
              </Box>
              <Box sx={styles.feed}>
                {POSTS.map((post) => (
                  <Box key={post.id} sx={styles.postCard}>
                    <Box sx={styles.postIcon}>{post.icon}</Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Text sx={styles.tag}>{txt(post.tag, locale)}</Text>
                      <Text sx={styles.postTitle}>{txt(post.title, locale)}</Text>
                      <Text sx={styles.postMeta}>{txt(post.meta, locale)}</Text>
                    </Box>
                  </Box>
                ))}
              </Box>
              <button type="button" sx={styles.primaryBtn} onClick={() => setTab('events')}>
                {L(locale, 'Browse campus events', '瀏覽校園活動', '浏览校园活动')} →
              </button>
            </Box>
          ) : null}

          {tab === 'events' ? (
            <Box>
              <Heading as="h3" sx={styles.h3}>{L(locale, 'Upcoming events', '即將舉行的活動', '即将举行的活动')}</Heading>
              <Box sx={styles.list}>
                {EVENTS.map((event) => {
                  const isJoined = joined.includes(event.id);
                  return (
                    <Box key={event.id} sx={styles.card}>
                      <Box sx={styles.postIcon}>{event.icon}</Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Text sx={styles.cardTitle}>{txt(event.title, locale)}</Text>
                        <Text sx={styles.cardMeta}>{txt(event.date, locale)} · {txt(event.venue, locale)}</Text>
                        <Text sx={styles.spots}>{event.spots} {L(locale, 'spots left', '名額剩餘', '名额剩余')}</Text>
                      </Box>
                      <button
                        type="button"
                        sx={isJoined ? styles.joinedBtn : styles.joinBtn}
                        onClick={() => toggleJoined(event.id)}>
                        {isJoined ? `✓ ${L(locale, 'Joined', '已參加', '已参加')}` : L(locale, 'Join', '參加', '参加')}
                      </button>
                    </Box>
                  );
                })}
              </Box>
              {joined.length > 0 ? (
                <Text sx={styles.confirmNote}>
                  ✓ {L(locale, 'Joined', '已報名', '已报名')} {joined.length} {L(locale, 'event(s). Reminder added to your calendar.', '個活動，已加入日曆提醒。', '个活动，已加入日历提醒。')}
                </Text>
              ) : null}
            </Box>
          ) : null}

          {tab === 'offers' ? (
            <Box>
              <Heading as="h3" sx={styles.h3}>{L(locale, 'Student offers', '學生優惠', '学生优惠')}</Heading>
              <Box sx={styles.list}>
                {OFFERS.map((offer) => {
                  const isSaved = saved.includes(offer.id);
                  return (
                    <Box key={offer.id} sx={styles.offerCard}>
                      <Box sx={styles.offerIcon}>{offer.icon}</Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Text sx={styles.cardTitle}>{txt(offer.title, locale)}</Text>
                        <Text sx={styles.cardMeta}>{txt(offer.shop, locale)}</Text>
                        <Text sx={styles.code}>CODE: {offer.code}</Text>
                      </Box>
                      <button type="button" sx={isSaved ? styles.joinedBtn : styles.joinBtn} onClick={() => toggleSaved(offer.id)}>
                        {isSaved ? `✓ ${L(locale, 'Saved', '已收藏', '已收藏')}` : L(locale, 'Save', '收藏', '收藏')}
                      </button>
                    </Box>
                  );
                })}
              </Box>
              {saved.length > 0 ? (
                <Text sx={styles.confirmNote}>
                  ✓ {L(locale, 'Saved', '已收藏', '已收藏')} {saved.length} {L(locale, 'offer(s) to your wallet.', '個優惠至你的錢包。', '个优惠至你的钱包。')}
                </Text>
              ) : null}
            </Box>
          ) : null}

          {tab === 'profile' ? (
            <Box>
              <Box sx={styles.profileCard}>
                <Box sx={styles.profileAvatar}>🎓</Box>
                <Box>
                  <Text sx={styles.cardTitle}>{L(locale, 'Student account', '學生帳戶', '学生账户')}</Text>
                  <Text sx={styles.cardMeta}>{txt(UNIVERSITIES.find((u) => u.id === uni).name, locale)} · {L(locale, 'Year 2', '二年級', '二年级')}</Text>
                </Box>
              </Box>
              <Box sx={styles.statsRow}>
                <Box sx={styles.statCard}>
                  <Text sx={styles.statValue}>{joined.length}</Text>
                  <Text sx={styles.statLabel}>{L(locale, 'Events joined', '已參加活動', '已参加活动')}</Text>
                </Box>
                <Box sx={styles.statCard}>
                  <Text sx={styles.statValue}>{saved.length}</Text>
                  <Text sx={styles.statLabel}>{L(locale, 'Offers saved', '已收藏優惠', '已收藏优惠')}</Text>
                </Box>
              </Box>
              <Text as="p" sx={styles.note}>
                {L(locale, 'Push notifications keep you posted about events and new student deals.', '推送通知會提醒你最新活動與學生優惠。', '推送通知会提醒你最新活动与学生优惠。')}
              </Text>
            </Box>
          ) : null}
        </Box>

        <Box sx={styles.tabBar}>
          {[
            ['home', '🏠', L(locale, 'Home', '首頁', '首页')],
            ['events', '📅', L(locale, 'Events', '活動', '活动')],
            ['offers', '🎟️', L(locale, 'Offers', '優惠', '优惠')],
            ['profile', '👤', L(locale, 'Profile', '我的', '我的')],
          ].map(([id, icon, label]) => (
            <button key={id} type="button" sx={tab === id ? styles.tabActive : styles.tab} onClick={() => setTab(id)}>
              <span aria-hidden="true">{icon}</span>
              <Text as="span" sx={{ fontSize: 0 }}>{label}</Text>
            </button>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

const styles = {
  outer: { backgroundColor: C.bg, p: [3, null, 5], display: 'flex', justifyContent: 'center', fontFamily: 'Ubuntu, sans-serif', color: C.ink },
  phone: { width: '100%', maxWidth: '460px', backgroundColor: '#fff', borderRadius: 24, border: `1px solid ${C.border}`, overflow: 'hidden', boxShadow: '0 16px 38px rgba(30,50,90,0.10)' },
  header: { px: [3, null, 4], py: 3, backgroundColor: C.accent, color: '#fff' },
  headerTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 },
  brand: { fontWeight: 700, fontSize: 2 },
  uniRow: { display: 'flex', gap: 1 },
  uniChip: { border: '1px solid rgba(255,255,255,0.45)', background: 'rgba(255,255,255,0.14)', color: '#fff', borderRadius: 14, px: 2, py: '4px', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  uniChipActive: { border: '1px solid #fff', background: '#fff', color: C.accentDark, borderRadius: 14, px: 2, py: '4px', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  headerSub: { display: 'block', fontSize: 0, color: 'rgba(255,255,255,0.88)', mt: 2 },
  content: { p: [3, null, 4], minHeight: '360px' },
  welcomeCard: { p: 3, borderRadius: 14, backgroundColor: '#fff7e8', border: '1px solid #f6dfb8', mb: 3 },
  welcomeTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  welcomeSub: { display: 'block', fontSize: 0, color: C.muted, mt: 1 },
  feed: { display: 'flex', flexDirection: 'column', gap: 2, mb: 3 },
  postCard: { display: 'flex', alignItems: 'flex-start', gap: 3, p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14 },
  postIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#fff4e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '19px', flexShrink: 0 },
  tag: { display: 'inline-block', fontSize: 0, fontWeight: 700, color: C.accentDark, textTransform: 'uppercase', letterSpacing: '0.5px', mb: 1 },
  postTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink, lineHeight: 1.4 },
  postMeta: { display: 'block', fontSize: 0, color: C.muted, mt: 1 },
  h3: { fontSize: [2, null, 3], fontWeight: 700, color: C.ink, mb: 3 },
  list: { display: 'flex', flexDirection: 'column', gap: 2, mb: 3 },
  card: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14 },
  cardTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  cardMeta: { display: 'block', fontSize: 0, color: C.muted, mt: 1, lineHeight: 1.5 },
  spots: { display: 'block', fontSize: 0, fontWeight: 700, color: C.accentDark, mt: 1 },
  joinBtn: { border: 'none', backgroundColor: C.accent, color: '#fff', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', flexShrink: 0 },
  joinedBtn: { border: '1px solid', borderColor: '#9ad0a8', backgroundColor: '#e8f5ec', color: '#2f7d4f', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', flexShrink: 0 },
  confirmNote: { display: 'block', p: 3, borderRadius: 12, backgroundColor: '#e8f5ec', color: '#2f7d4f', fontSize: 0, fontWeight: 700 },
  offerCard: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14 },
  offerIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#eef4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 },
  code: { display: 'inline-block', fontSize: 0, fontWeight: 700, color: C.blue, backgroundColor: '#eef4ff', borderRadius: 8, px: 2, py: '2px', mt: 1, letterSpacing: '0.5px' },
  primaryBtn: { border: 'none', backgroundColor: C.accent, color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  profileCard: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, mb: 3 },
  profileAvatar: { width: 48, height: 48, borderRadius: '50%', backgroundColor: '#fff4e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' },
  statsRow: { display: 'grid', gridTemplateColumns: ['1fr', 'repeat(2, 1fr)'], gap: 3, mb: 3 },
  statCard: { p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, textAlign: 'center' },
  statValue: { display: 'block', fontSize: 3, fontWeight: 700, color: C.accentDark },
  statLabel: { display: 'block', fontSize: 0, color: C.muted, mt: 1 },
  note: { fontSize: 0, color: C.muted, lineHeight: 1.6, m: 0 },
  tabBar: { display: 'flex', borderTop: `1px solid ${C.border}`, backgroundColor: '#fff' },
  tab: { flex: 1, border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', py: 2, cursor: 'pointer', color: C.muted, fontFamily: 'Ubuntu, sans-serif' },
  tabActive: { flex: 1, border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', py: 2, cursor: 'pointer', color: C.accentDark, fontWeight: 700, fontFamily: 'Ubuntu, sans-serif' },
};
