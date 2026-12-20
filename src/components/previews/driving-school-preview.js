/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const C = {
  bg: '#f4f8ef',
  ink: '#1f2a1a',
  muted: '#64705c',
  accent: '#56a91f',
  accentDark: '#3f7d15',
  border: '#dbe7cf',
  card: '#ffffff',
  soft: '#eaf4df',
};

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const INSTRUCTORS = [
  { id: 'wong', name: { en: 'Mr. Wong', zh: '黃師傅', 'zh-cn': '黄师傅' }, district: { en: 'Mong Kok', zh: '旺角', 'zh-cn': '旺角' }, years: 12, rating: 4.9, reviews: 86, car: { en: 'Toyota Prius · Auto', zh: '豐田 Prius · 自動波', 'zh-cn': '丰田 Prius · 自动挡' }, price: 480, icon: '🚗' },
  { id: 'chan', name: { en: 'Ms. Chan', zh: '陳師傅', 'zh-cn': '陈师傅' }, district: { en: 'Sha Tin', zh: '沙田', 'zh-cn': '沙田' }, years: 8, rating: 4.8, reviews: 64, car: { en: 'Honda Jazz · Auto', zh: '本田 Jazz · 自動波', 'zh-cn': '本田 Jazz · 自动挡' }, price: 450, icon: '🚙' },
  { id: 'lee', name: { en: 'Mr. Lee', zh: '李師傅', 'zh-cn': '李师傅' }, district: { en: 'Kwun Tong', zh: '觀塘', 'zh-cn': '观塘' }, years: 15, rating: 5.0, reviews: 102, car: { en: 'VW Golf · Manual', zh: '福士 Golf · 棍波', 'zh-cn': '大众 Golf · 手动挡' }, price: 500, icon: '🚘' },
];

const LESSONS = [
  { id: 'single', name: { en: 'Single lesson', zh: '單堂練習', 'zh-cn': '单节练习' }, desc: { en: '45 min · pick-up included', zh: '45 分鐘 · 包接送', 'zh-cn': '45 分钟 · 包接送' }, price: 480, icon: '🎯' },
  { id: 'mock', name: { en: 'Mock test', zh: '模擬考試', 'zh-cn': '模拟考试' }, desc: { en: 'Driving test route practice', zh: '駕駛考試路線練習', 'zh-cn': '驾驶考试路线练习' }, price: 650, icon: '📋' },
  { id: 'pack', name: { en: '5-lesson package', zh: '五堂套餐', 'zh-cn': '五节套餐' }, desc: { en: 'Save HK$150 · flexible dates', zh: '省 HK$150 · 日期靈活', 'zh-cn': '省 HK$150 · 日期灵活' }, price: 2250, icon: '📦' },
];

const DATES = [
  { day: { en: 'Sat', zh: '六', 'zh-cn': '六' }, date: '14' },
  { day: { en: 'Sun', zh: '日', 'zh-cn': '日' }, date: '15' },
  { day: { en: 'Mon', zh: '一', 'zh-cn': '一' }, date: '16' },
  { day: { en: 'Tue', zh: '二', 'zh-cn': '二' }, date: '17' },
];
const TIMES = ['09:00', '11:00', '14:00', '16:30'];

const txt = (value, locale) => value[locale] || value.en;

export default function DrivingSchoolPreview({ locale = 'en' }) {
  const [step, setStep] = useState('home'); // home | instructors | slot | confirmed
  const [lesson, setLesson] = useState(LESSONS[0]);
  const [instructor, setInstructor] = useState(INSTRUCTORS[0]);
  const [dateIdx, setDateIdx] = useState(0);
  const [timeIdx, setTimeIdx] = useState(1);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const date = DATES[dateIdx];
  const time = TIMES[timeIdx];

  return (
    <Box sx={styles.outer}>
      <Box sx={styles.phone}>
        <Box sx={styles.appBar}>
          <Box sx={styles.avatar}>🎓</Box>
          <Box sx={{ flex: 1 }}>
            <Text sx={styles.appTitle}>Drive School</Text>
            <Text sx={styles.appSub}>{L(locale, 'Learn with a verified instructor', '跟已認證師傅學車', '跟已认证教练学车')}</Text>
          </Box>
          <Text sx={styles.stepBadge}>
            {step === 'home' ? '1/3' : step === 'instructors' ? '2/3' : step === 'slot' ? '3/3' : '✓'}
          </Text>
        </Box>

        {step === 'home' ? (
          <Box sx={styles.content}>
            <Heading as="h3" sx={styles.h3}>
              {L(locale, 'Book your next driving lesson', '預約下一堂駕駛課', '预约下一节驾驶课')}
            </Heading>
            <Text as="p" sx={styles.muted}>
              {L(locale, 'Choose a lesson type to get started.', '選擇課堂類型開始預約。', '选择课程类型开始预约。')}
            </Text>
            <Box sx={styles.list}>
              {LESSONS.map((item) => (
                <Box
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  sx={lesson.id === item.id ? styles.cardActive : styles.card}
                  onClick={() => {
                    setLesson(item);
                    setStep('instructors');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setLesson(item);
                      setStep('instructors');
                    }
                  }}>
                  <Text sx={styles.cardIcon}>{item.icon}</Text>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Text sx={styles.cardTitle}>{txt(item.name, locale)}</Text>
                    <Text sx={styles.cardDesc}>{txt(item.desc, locale)}</Text>
                  </Box>
                  <Text sx={styles.price}>HK${item.price}</Text>
                </Box>
              ))}
            </Box>
          </Box>
        ) : null}

        {step === 'instructors' ? (
          <Box sx={styles.content}>
            <Text sx={styles.eyebrow}>{txt(lesson.name, locale)}</Text>
            <Heading as="h3" sx={styles.h3}>
              {L(locale, 'Choose an instructor', '選擇師傅', '选择教练')}
            </Heading>
            <Box sx={styles.list}>
              {INSTRUCTORS.map((item) => (
                <Box
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  sx={instructor.id === item.id ? styles.cardActive : styles.card}
                  onClick={() => {
                    setInstructor(item);
                    setStep('slot');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setInstructor(item);
                      setStep('slot');
                    }
                  }}>
                  <Box sx={styles.instructorAvatar}>{item.icon}</Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Text sx={styles.cardTitle}>{txt(item.name, locale)}</Text>
                    <Text sx={styles.cardDesc}>
                      {txt(item.district, locale)} · {item.years} {L(locale, 'yrs', '年', '年')} · ⭐ {item.rating} ({item.reviews})
                    </Text>
                    <Text sx={styles.cardDesc}>{txt(item.car, locale)}</Text>
                    <Text sx={styles.verified}>✓ {L(locale, 'Verified instructor', '已認證師傅', '已认证教练')}</Text>
                  </Box>
                  <Text sx={styles.price}>HK${item.price}</Text>
                </Box>
              ))}
            </Box>
            <button type="button" sx={styles.backBtn} onClick={() => setStep('home')}>
              ← {L(locale, 'Back', '返回', '返回')}
            </button>
          </Box>
        ) : null}

        {step === 'slot' ? (
          <Box sx={styles.content}>
            <Text sx={styles.eyebrow}>{txt(lesson.name, locale)} · {txt(instructor.name, locale)}</Text>
            <Heading as="h3" sx={styles.h3}>
              {L(locale, 'Pick a date and time', '選擇日期與時間', '选择日期与时间')}
            </Heading>
            <Text sx={styles.label}>{L(locale, 'Date', '日期', '日期')}</Text>
            <Box sx={styles.chipRow}>
              {DATES.map((item, index) => (
                <button key={item.date} type="button" sx={dateIdx === index ? styles.dateChipActive : styles.dateChip} onClick={() => setDateIdx(index)}>
                  <Text sx={styles.dateDay}>{txt(item.day, locale)}</Text>
                  <Text sx={styles.dateNum}>{item.date}</Text>
                </button>
              ))}
            </Box>
            <Text sx={styles.label}>{L(locale, 'Time', '時間', '时间')}</Text>
            <Box sx={styles.chipRow}>
              {TIMES.map((item, index) => (
                <button key={item} type="button" sx={timeIdx === index ? styles.timeChipActive : styles.timeChip} onClick={() => setTimeIdx(index)}>
                  {item}
                </button>
              ))}
            </Box>
            <Box sx={styles.summary}>
              <Text sx={styles.summaryTitle}>
                {txt(lesson.name, locale)} · {txt(instructor.name, locale)}
              </Text>
              <Text sx={styles.summaryMeta}>
                {txt(date.day, locale)} {date.date} · {time} · {txt(instructor.district, locale)}
              </Text>
              <Text sx={styles.total}>HK${lesson.id === 'pack' ? lesson.price : instructor.price}</Text>
            </Box>
            <Box sx={styles.actions}>
              <button type="button" sx={styles.backBtn} onClick={() => setStep('instructors')}>
                ← {L(locale, 'Back', '返回', '返回')}
              </button>
              <button type="button" sx={styles.primaryBtn} onClick={() => setStep('confirmed')}>
                {L(locale, 'Confirm lesson', '確認課堂', '确认课程')} →
              </button>
            </Box>
          </Box>
        ) : null}

        {step === 'confirmed' ? (
          <Box sx={styles.content}>
            <Box sx={styles.successCard}>
              <Text sx={styles.successIcon}>✓</Text>
              <Heading as="h3" sx={styles.h3}>{L(locale, 'Lesson booked!', '課堂已預約！', '课程已预约！')}</Heading>
              <Text as="p" sx={styles.muted}>
                {txt(lesson.name, locale)} · {txt(instructor.name, locale)}
              </Text>
              <Box sx={styles.summaryInner}>
                <Text sx={styles.summaryTitle}>{txt(date.day, locale)} {date.date} · {time}</Text>
                <Text sx={styles.summaryMeta}>{txt(instructor.district, locale)} · {txt(instructor.car, locale)}</Text>
                <Text sx={styles.total}>HK${lesson.id === 'pack' ? lesson.price : instructor.price}</Text>
              </Box>
              {!sent ? (
                <Box sx={styles.messageBox}>
                  <Text sx={styles.label}>{L(locale, 'Message your instructor', '訊息給師傅', '给教练发消息')}</Text>
                  <Box sx={styles.messageRow}>
                    <Box
                      as="input"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={L(locale, 'e.g. Pick-up at MTR station?', '例如：港鐵站接送？', '例如：地铁站接送？')}
                      sx={styles.input}
                    />
                    <button type="button" sx={styles.primaryBtnSmall} onClick={() => setSent(true)}>
                      {L(locale, 'Send', '發送', '发送')}
                    </button>
                  </Box>
                </Box>
              ) : (
                <Text sx={styles.sentNote}>
                  ✓ {L(locale, 'Message sent to instructor.', '已發送訊息給師傅。', '已发送消息给教练。')}
                </Text>
              )}
              <button type="button" sx={styles.primaryBtn} onClick={() => { setSent(false); setMessage(''); setStep('home'); }}>
                {L(locale, 'Book another lesson', '預約另一堂', '预约另一节')}
              </button>
            </Box>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

const styles = {
  outer: { backgroundColor: C.bg, p: [3, null, 5], display: 'flex', justifyContent: 'center', fontFamily: 'Ubuntu, sans-serif', color: C.ink },
  phone: { width: '100%', maxWidth: '460px', backgroundColor: C.card, borderRadius: 24, border: `1px solid ${C.border}`, overflow: 'hidden', boxShadow: '0 18px 40px rgba(40,80,20,0.10)' },
  appBar: { display: 'flex', alignItems: 'center', gap: 3, px: 3, py: 3, backgroundColor: C.soft, borderBottom: `1px solid ${C.border}` },
  avatar: { width: 40, height: 40, borderRadius: '50%', backgroundColor: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },
  appTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  appSub: { display: 'block', fontSize: 0, color: C.muted },
  stepBadge: { fontSize: 0, fontWeight: 700, color: C.accentDark, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, px: 2, py: '4px' },
  content: { p: [3, null, 4] },
  h3: { fontSize: [2, null, 3], fontWeight: 700, color: C.ink, mb: 2 },
  muted: { fontSize: 1, lineHeight: 1.6, color: C.muted, mb: 3 },
  eyebrow: { display: 'block', fontSize: 0, fontWeight: 700, color: C.accentDark, textTransform: 'uppercase', letterSpacing: '0.6px', mb: 2 },
  list: { display: 'flex', flexDirection: 'column', gap: 2, mb: 4 },
  card: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: `1px solid ${C.border}`, borderRadius: 14, cursor: 'pointer', '&:hover': { borderColor: C.accent } },
  cardActive: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: `2px solid ${C.accent}`, borderRadius: 14, cursor: 'pointer' },
  cardIcon: { fontSize: '24px' },
  instructorAvatar: { width: 44, height: 44, borderRadius: '50%', backgroundColor: C.soft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 },
  cardTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  cardDesc: { display: 'block', fontSize: 0, color: C.muted, lineHeight: 1.5, mt: 1 },
  verified: { display: 'inline-block', fontSize: 0, fontWeight: 700, color: C.accentDark, backgroundColor: C.soft, borderRadius: 10, px: 2, py: '2px', mt: 1 },
  price: { fontWeight: 700, fontSize: 1, color: C.accentDark, whiteSpace: 'nowrap' },
  label: { display: 'block', fontSize: 0, fontWeight: 700, color: C.ink, mb: 2, mt: 2 },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 },
  dateChip: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', px: 3, py: 2, borderRadius: 12, border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.ink, fontSize: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  dateChipActive: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', px: 3, py: 2, borderRadius: 12, border: `2px solid ${C.accent}`, backgroundColor: C.soft, color: C.ink, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  dateDay: { fontSize: 0, color: C.muted },
  dateNum: { fontSize: 2, fontWeight: 700 },
  timeChip: { px: 3, py: 2, borderRadius: 18, border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.ink, fontSize: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  timeChipActive: { px: 3, py: 2, borderRadius: 18, border: `1px solid ${C.accent}`, backgroundColor: C.accent, color: '#fff', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  summary: { p: 3, backgroundColor: C.soft, borderRadius: 12, mb: 4 },
  summaryInternal: {},
  summaryInner: { p: 3, backgroundColor: C.soft, borderRadius: 12, mb: 3, textAlign: 'left' },
  summaryTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  summaryMeta: { display: 'block', fontSize: 0, color: C.muted, mt: 1, lineHeight: 1.5 },
  total: { display: 'block', fontWeight: 700, fontSize: 2, color: C.accentDark, mt: 2 },
  actions: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' },
  primaryBtn: { border: 'none', backgroundColor: C.accent, color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { backgroundColor: C.accentDark } },
  primaryBtnSmall: { border: 'none', backgroundColor: C.accent, color: '#fff', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  backBtn: { border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.muted, borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  successCard: { textAlign: 'center', p: 3 },
  successIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: '50%', backgroundColor: C.soft, color: C.accentDark, fontSize: 2, fontWeight: 700, mb: 2 },
  messageBox: { textAlign: 'left', mb: 3 },
  messageRow: { display: 'flex', gap: 2, flexWrap: 'wrap' },
  input: { flex: 1, minWidth: 160, border: `1px solid ${C.border}`, borderRadius: 18, px: 3, py: 2, fontSize: 0, backgroundColor: '#fff', color: C.ink, fontFamily: 'Ubuntu, sans-serif' },
  sentNote: { display: 'block', fontSize: 0, fontWeight: 700, color: C.accentDark, mb: 3 },
};
