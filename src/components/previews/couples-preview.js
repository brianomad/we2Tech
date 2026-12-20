/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const C = {
  bg: '#f1f7f8',
  ink: '#17343a',
  muted: '#5d7a80',
  teal: '#0e7490',
  tealDark: '#0a5a70',
  rose: '#e26d8d',
  border: '#d5e4e7',
  card: '#ffffff',
  soft: '#e6f3f5',
};

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const INITIAL_CHAT = [
  { from: 'them', text: { en: 'Good morning ☀️ Did you sleep well?', zh: '早晨 ☀️ 睡得好嗎？', 'zh-cn': '早安 ☀️ 睡得好吗？' } },
  { from: 'me', text: { en: 'Morning! Coffee first, then our weekend plan?', zh: '早晨！先喝咖啡，再計劃週末？', 'zh-cn': '早安！先喝咖啡，再计划周末？' } },
  { from: 'them', text: { en: 'Yes! I added a beach day to our calendar.', zh: '好！我已在日曆加上沙灘日。', 'zh-cn': '好！我已在日历加上沙滩日。' } },
];

const ALBUM = [
  { id: 1, icon: '🌅', label: { en: 'Sunset walk', zh: '日落散步', 'zh-cn': '日落散步' }, bg: '#f7c6a3' },
  { id: 2, icon: '☕', label: { en: 'Coffee date', zh: '咖啡約會', 'zh-cn': '咖啡约会' }, bg: '#d9c3ab' },
  { id: 3, icon: '🌊', label: { en: 'Beach day', zh: '沙灘日', 'zh-cn': '沙滩日' }, bg: '#a7d8e8' },
  { id: 4, icon: '🎂', label: { en: 'Birthday', zh: '生日', 'zh-cn': '生日' }, bg: '#f3b7c8' },
];

const EVENTS = [
  { date: { en: '24 Dec', zh: '12月24日', 'zh-cn': '12月24日' }, label: { en: 'Christmas Eve dinner', zh: '平安夜晚餐', 'zh-cn': '平安夜晚餐' } },
  { date: { en: '1 Jan', zh: '1月1日', 'zh-cn': '1月1日' }, label: { en: 'New Year sunrise', zh: '元旦日出', 'zh-cn': '元旦日出' } },
  { date: { en: '14 Feb', zh: '2月14日', 'zh-cn': '2月14日' }, label: { en: 'Valentine’s Day', zh: '情人節', 'zh-cn': '情人节' } },
];

const txt = (value, locale) => value[locale] || value.en;

export default function CouplesPreview({ locale = 'en' }) {
  const [paired, setPaired] = useState(false);
  const [code, setCode] = useState('');
  const [tab, setTab] = useState('home'); // home | chat | album | calendar
  const [messages, setMessages] = useState(INITIAL_CHAT);
  const [draft, setDraft] = useState('');
  const [liked, setLiked] = useState([]);

  const send = () => {
    if (!draft.trim()) return;
    setMessages([...messages, { from: 'me', text: draft.trim() }]);
    setDraft('');
  };

  const toggleLike = (id) => {
    setLiked((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  };

  return (
    <Box sx={styles.outer}>
      <Box sx={styles.phone}>
        {!paired ? (
          <Box sx={styles.pairScreen}>
            <Text sx={styles.pairIcon}>💞</Text>
            <Heading as="h3" sx={styles.pairTitle}>{L(locale, 'Your private space for two', '屬於兩個人的私人空間', '属于两个人的私密空间')}</Heading>
            <Text as="p" sx={styles.pairText}>
              {L(locale, 'Pair with your partner using an invite code. One shared space for chat, photos and dates.', '用邀請碼與伴侶配對，共享對話、相片與重要日子。', '用邀请码与伴侣配对，共享聊天、照片与重要日子。')}
            </Text>
            <Text sx={styles.label}>{L(locale, 'Invite code', '邀請碼', '邀请码')}</Text>
            <Box
              as="input"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="LOVE-2026"
              sx={styles.codeInput}
            />
            <button type="button" sx={styles.primaryBtn} onClick={() => setPaired(true)}>
              {L(locale, 'Pair now', '立即配對', '立即配对')} →
            </button>
            <Text sx={styles.hint}>{L(locale, 'Tip: try any code, e.g. LOVE-2026', '提示：輸入任何代碼，例如 LOVE-2026', '提示：输入任何代码，例如 LOVE-2026')}</Text>
          </Box>
        ) : (
          <Box>
            <Box sx={styles.appBar}>
              <Box sx={styles.avatars}>
                <Box sx={styles.avatarA}>A</Box>
                <Box sx={styles.avatarB}>J</Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Text sx={styles.appTitle}>{L(locale, 'Alex & Jamie', 'Alex 與 Jamie', 'Alex 与 Jamie')}</Text>
                <Text sx={styles.appSub}>{L(locale, 'Together since 5 Jun 2025', '2025 年 6 月 5 日起在一起', '2025 年 6 月 5 日起在一起')}</Text>
              </Box>
              <Text sx={styles.dayCount}>531 {L(locale, 'days', '日', '天')}</Text>
            </Box>

            <Box sx={styles.content}>
              {tab === 'home' ? (
                <Box>
                  <Box sx={styles.loveCard}>
                    <Text sx={styles.loveLabel}>{L(locale, 'Our space', '我們的空間', '我们的空间')}</Text>
                    <Text sx={styles.loveTitle}>531 {L(locale, 'days together', '日在一起', '天在一起')}</Text>
                    <Text sx={styles.loveSub}>{L(locale, 'Next anniversary: 5 Jun · 167 days to go', '下個紀念日：6 月 5 日 · 尚餘 167 日', '下个纪念日：6 月 5 日 · 剩余 167 天')}</Text>
                  </Box>
                  <Box sx={styles.quickGrid}>
                    <Box role="button" tabIndex={0} sx={styles.quickCard} onClick={() => setTab('chat')} onKeyDown={(e) => { if (e.key === 'Enter') setTab('chat'); }}>
                      <Text sx={styles.quickIcon}>💬</Text>
                      <Text sx={styles.quickLabel}>{L(locale, 'Chat', '對話', '聊天')}</Text>
                    </Box>
                    <Box role="button" tabIndex={0} sx={styles.quickCard} onClick={() => setTab('album')} onKeyDown={(e) => { if (e.key === 'Enter') setTab('album'); }}>
                      <Text sx={styles.quickIcon}>🖼️</Text>
                      <Text sx={styles.quickLabel}>{L(locale, 'Album', '相簿', '相册')}</Text>
                    </Box>
                    <Box role="button" tabIndex={0} sx={styles.quickCard} onClick={() => setTab('calendar')} onKeyDown={(e) => { if (e.key === 'Enter') setTab('calendar'); }}>
                      <Text sx={styles.quickIcon}>📅</Text>
                      <Text sx={styles.quickLabel}>{L(locale, 'Calendar', '日曆', '日历')}</Text>
                    </Box>
                  </Box>
                  <Box sx={styles.noteCard}>
                    <Text sx={styles.noteTitle}>{L(locale, 'Today’s note', '今日筆記', '今日笔记')}</Text>
                    <Text sx={styles.noteText}>{L(locale, 'Remember to book the table for Saturday 🍽️', '記得預訂星期六的餐廳 🍽️', '记得预订星期六的餐厅 🍽️')}</Text>
                  </Box>
                </Box>
              ) : null}

              {tab === 'chat' ? (
                <Box>
                  <Box sx={styles.chatList}>
                    {messages.map((msg, index) => (
                      <Box key={index} sx={msg.from === 'me' ? styles.msgOut : styles.msgIn}>
                        <Text sx={msg.from === 'me' ? styles.bubbleOut : styles.bubbleIn}>{txt(msg.text, locale)}</Text>
                      </Box>
                    ))}
                  </Box>
                  <Box sx={styles.chatInputRow}>
                    <Box
                      as="input"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
                      placeholder={L(locale, 'Write a message…', '輸入訊息…', '输入消息…')}
                      sx={styles.input}
                    />
                    <button type="button" sx={styles.sendBtn} onClick={send}>{L(locale, 'Send', '發送', '发送')}</button>
                  </Box>
                </Box>
              ) : null}

              {tab === 'album' ? (
                <Box>
                  <Heading as="h3" sx={styles.h3}>{L(locale, 'Shared album', '共享相簿', '共享相册')}</Heading>
                  <Box sx={styles.albumGrid}>
                    {ALBUM.map((item) => (
                      <Box key={item.id} sx={styles.albumCard} onClick={() => toggleLike(item.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') toggleLike(item.id); }}>
                        <Box sx={{ ...styles.albumVisual, backgroundColor: item.bg }}>
                          <Text sx={styles.albumIcon}>{item.icon}</Text>
                        </Box>
                        <Text sx={styles.albumLabel}>{txt(item.label, locale)}</Text>
                        <Text sx={styles.albumLike}>{liked.includes(item.id) ? '❤️' : '🤍'}</Text>
                      </Box>
                    ))}
                  </Box>
                  <Text sx={styles.hint}>{L(locale, 'Tap a memory to favourite it.', '點按回憶即可收藏。', '点击回忆即可收藏。')}</Text>
                </Box>
              ) : null}

              {tab === 'calendar' ? (
                <Box>
                  <Heading as="h3" sx={styles.h3}>{L(locale, 'Shared calendar', '共享日曆', '共享日历')}</Heading>
                  <Box sx={styles.eventList}>
                    {EVENTS.map((event) => (
                      <Box key={event.date.en} sx={styles.eventCard}>
                        <Text sx={styles.eventDate}>{txt(event.date, locale)}</Text>
                        <Text sx={styles.eventLabel}>{txt(event.label, locale)}</Text>
                        <Text sx={styles.eventTick}>✓</Text>
                      </Box>
                    ))}
                  </Box>
                </Box>
              ) : null}
            </Box>

            <Box sx={styles.tabBar}>
              {[
                ['home', '🏠', L(locale, 'Home', '主頁', '主页')],
                ['chat', '💬', L(locale, 'Chat', '對話', '聊天')],
                ['album', '🖼️', L(locale, 'Album', '相簿', '相册')],
                ['calendar', '📅', L(locale, 'Calendar', '日曆', '日历')],
              ].map(([id, icon, label]) => (
                <button key={id} type="button" sx={tab === id ? styles.tabActive : styles.tab} onClick={() => setTab(id)}>
                  <span aria-hidden="true">{icon}</span>
                  <Text as="span" sx={{ fontSize: 0 }}>{label}</Text>
                </button>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

const styles = {
  outer: { backgroundColor: C.bg, p: [3, null, 5], display: 'flex', justifyContent: 'center', fontFamily: 'Ubuntu, sans-serif', color: C.ink },
  phone: { width: '100%', maxWidth: '460px', backgroundColor: C.card, borderRadius: 24, border: `1px solid ${C.border}`, overflow: 'hidden', boxShadow: '0 16px 38px rgba(14,80,100,0.10)' },
  pairScreen: { p: [4, null, 5], textAlign: 'center', background: 'linear-gradient(135deg, #0e7490 0%, #155e75 100%)', color: '#fff' },
  pairIcon: { fontSize: '42px', display: 'block', mb: 2 },
  pairTitle: { fontSize: [2, null, 3], fontWeight: 700, color: '#fff', mb: 2 },
  pairText: { fontSize: 1, lineHeight: 1.7, color: 'rgba(255,255,255,0.88)', mb: 4 },
  label: { display: 'block', fontSize: 0, fontWeight: 700, color: 'rgba(255,255,255,0.9)', mb: 2, textAlign: 'left' },
  codeInput: { width: '100%', p: 2, borderRadius: 10, border: 'none', fontSize: 1, fontFamily: 'Ubuntu, sans-serif', color: C.ink, backgroundColor: '#fff', mb: 3, textAlign: 'center', letterSpacing: '2px', fontWeight: 700 },
  primaryBtn: { width: '100%', border: 'none', backgroundColor: C.rose, color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', mb: 3 },
  hint: { display: 'block', fontSize: 0, color: C.muted, mt: 2, textAlign: 'center' },
  appBar: { display: 'flex', alignItems: 'center', gap: 2, px: 3, py: 3, backgroundColor: C.teal, color: '#fff' },
  avatars: { display: 'flex', alignItems: 'center' },
  avatarA: { width: 32, height: 32, borderRadius: '50%', backgroundColor: '#f7b4c6', color: '#7a1f3c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 0, border: '2px solid #fff' },
  avatarB: { width: 32, height: 32, borderRadius: '50%', backgroundColor: '#bfe6ec', color: '#0a4a58', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 0, border: '2px solid #fff', ml: '-8px' },
  appTitle: { display: 'block', color: '#fff', fontWeight: 700, fontSize: 1 },
  appSub: { display: 'block', color: 'rgba(255,255,255,0.82)', fontSize: 0 },
  dayCount: { color: '#fff', fontWeight: 700, fontSize: 0, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 14, px: 2, py: '4px' },
  content: { p: [3, null, 4], minHeight: '350px' },
  loveCard: { p: 4, borderRadius: 16, background: 'linear-gradient(135deg, #0e7490 0%, #e26d8d 100%)', color: '#fff', mb: 3, textAlign: 'center' },
  loveLabel: { display: 'block', fontSize: 0, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9, mb: 1 },
  loveTitle: { display: 'block', fontSize: [3, null, 4], fontWeight: 700, mb: 1 },
  loveSub: { display: 'block', fontSize: 0, opacity: 0.9 },
  quickGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, mb: 3 },
  quickCard: { p: 3, borderRadius: 14, backgroundColor: C.soft, border: `1px solid ${C.border}`, textAlign: 'center', cursor: 'pointer', '&:hover': { borderColor: C.teal } },
  quickIcon: { display: 'block', fontSize: '24px', mb: 1 },
  quickLabel: { display: 'block', fontSize: 0, fontWeight: 700, color: C.ink },
  noteCard: { p: 3, borderRadius: 14, backgroundColor: '#fff7fa', border: '1px solid #f6d4df' },
  noteTitle: { display: 'block', fontSize: 0, fontWeight: 700, color: C.rose, textTransform: 'uppercase', letterSpacing: '0.6px', mb: 1 },
  noteText: { display: 'block', fontSize: 1, color: C.ink, lineHeight: 1.6 },
  chatList: { display: 'flex', flexDirection: 'column', gap: 2, mb: 3, minHeight: '220px' },
  msgIn: { display: 'flex', justifyContent: 'flex-start' },
  msgOut: { display: 'flex', justifyContent: 'flex-end' },
  bubbleIn: { display: 'inline-block', maxWidth: '82%', p: 2, borderRadius: '14px 14px 14px 3px', backgroundColor: C.soft, color: C.ink, fontSize: 0, lineHeight: 1.6 },
  bubbleOut: { display: 'inline-block', maxWidth: '82%', p: 2, borderRadius: '14px 14px 3px 14px', backgroundColor: C.teal, color: '#fff', fontSize: 0, lineHeight: 1.6 },
  chatInputRow: { display: 'flex', gap: 2 },
  input: { flex: 1, minWidth: 0, p: 2, borderRadius: 18, border: `1px solid ${C.border}`, fontSize: 0, fontFamily: 'Ubuntu, sans-serif', color: C.ink, backgroundColor: '#fff' },
  sendBtn: { border: 'none', backgroundColor: C.teal, color: '#fff', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  h3: { fontSize: 2, fontWeight: 700, color: C.ink, mb: 3 },
  albumGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3 },
  albumCard: { position: 'relative', borderRadius: 14, overflow: 'hidden', border: `1px solid ${C.border}`, cursor: 'pointer', backgroundColor: '#fff' },
  albumVisual: { height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  albumIcon: { fontSize: '34px' },
  albumLabel: { display: 'block', p: 2, fontSize: 0, fontWeight: 700, color: C.ink },
  albumLike: { position: 'absolute', top: 2, right: 2, fontSize: 1 },
  eventList: { display: 'flex', flexDirection: 'column', gap: 2 },
  eventCard: { display: 'flex', alignItems: 'center', gap: 3, p: 3, borderRadius: 14, backgroundColor: '#fff', border: `1px solid ${C.border}` },
  eventDate: { fontWeight: 700, color: C.teal, fontSize: 0, minWidth: 58 },
  eventLabel: { flex: 1, fontSize: 1, fontWeight: 600, color: C.ink },
  eventTick: { color: C.teal, fontWeight: 700 },
  tabBar: { display: 'flex', borderTop: `1px solid ${C.border}` },
  tab: { flex: 1, border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', py: 2, cursor: 'pointer', color: C.muted, fontFamily: 'Ubuntu, sans-serif' },
  tabActive: { flex: 1, border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', py: 2, cursor: 'pointer', color: C.teal, fontWeight: 700, fontFamily: 'Ubuntu, sans-serif' },
};
