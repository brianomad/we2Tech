/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const C = {
  bg: '#151033',
  panel: '#1f1748',
  ink: '#f3ecff',
  muted: '#b7a9d9',
  gold: '#d9b45f',
  border: '#3a2d6e',
  accent: '#7c3aed',
  soft: '#2a2057',
};

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const PALACES = [
  { id: 'xun', num: '4', name: { en: 'Xun', zh: '巽', 'zh-cn': '巽' }, element: { en: 'Wood', zh: '木', 'zh-cn': '木' }, star: { en: 'Tian Fu', zh: '天輔', 'zh-cn': '天辅' }, door: { en: 'Open', zh: '開門', 'zh-cn': '开门' }, note: { en: 'Good for planning, learning and outreach.', zh: '利於規劃、學習與拓展。', 'zh-cn': '利于规划、学习与拓展。' } },
  { id: 'li', num: '9', name: { en: 'Li', zh: '離', 'zh-cn': '离' }, element: { en: 'Fire', zh: '火', 'zh-cn': '火' }, star: { en: 'Tian Ying', zh: '天英', 'zh-cn': '天英' }, door: { en: 'Scenery', zh: '景門', 'zh-cn': '景门' }, note: { en: 'Visibility and reputation — good for presentations.', zh: '主名聲與曝光，利於簡報與展示。', 'zh-cn': '主名声与曝光，利于演示与展示。' } },
  { id: 'kun', num: '2', name: { en: 'Kun', zh: '坤', 'zh-cn': '坤' }, element: { en: 'Earth', zh: '土', 'zh-cn': '土' }, star: { en: 'Tian Rui', zh: '天芮', 'zh-cn': '天芮' }, door: { en: 'Death', zh: '死門', 'zh-cn': '死门' }, note: { en: 'Slow progress; focus on maintenance and patience.', zh: '進展較慢，宜專注維護與耐心。', 'zh-cn': '进展较慢，宜专注维护与耐心。' } },
  { id: 'zhen', num: '3', name: { en: 'Zhen', zh: '震', 'zh-cn': '震' }, element: { en: 'Wood', zh: '木', 'zh-cn': '木' }, star: { en: 'Tian Chong', zh: '天沖', 'zh-cn': '天冲' }, door: { en: 'Harm', zh: '傷門', 'zh-cn': '伤门' }, note: { en: 'Movement and action; avoid rushed decisions.', zh: '主行動與變動，忌倉促決定。', 'zh-cn': '主行动与变动，忌仓促决定。' } },
  { id: 'center', num: '5', name: { en: 'Centre', zh: '中', 'zh-cn': '中' }, element: { en: 'Earth', zh: '土', 'zh-cn': '土' }, star: { en: 'Tian Qin', zh: '天禽', 'zh-cn': '天禽' }, door: { en: '—', zh: '—', 'zh-cn': '—' }, note: { en: 'The centre anchors the chart. Review the surrounding palaces.', zh: '中宮為全局核心，宜綜合周邊宮位判斷。', 'zh-cn': '中宫为全局核心，宜综合周边宫位判断。' } },
  { id: 'dui', num: '7', name: { en: 'Dui', zh: '兌', 'zh-cn': '兑' }, element: { en: 'Metal', zh: '金', 'zh-cn': '金' }, star: { en: 'Tian Zhu', zh: '天柱', 'zh-cn': '天柱' }, door: { en: 'Rest', zh: '休門', 'zh-cn': '休门' }, note: { en: 'Communication and negotiation; good for meetings.', zh: '主溝通與協商，利於會面。', 'zh-cn': '主沟通与协商，利于会面。' } },
  { id: 'gen', num: '8', name: { en: 'Gen', zh: '艮', 'zh-cn': '艮' }, element: { en: 'Earth', zh: '土', 'zh-cn': '土' }, star: { en: 'Tian Ren', zh: '天任', 'zh-cn': '天任' }, door: { en: 'Life', zh: '生門', 'zh-cn': '生门' }, note: { en: 'Growth and resources — favourable for new starts.', zh: '主生長與資源，利於新開始。', 'zh-cn': '主生长与资源，利于新开始。' } },
  { id: 'kan', num: '1', name: { en: 'Kan', zh: '坎', 'zh-cn': '坎' }, element: { en: 'Water', zh: '水', 'zh-cn': '水' }, star: { en: 'Tian Peng', zh: '天蓬', 'zh-cn': '天蓬' }, door: { en: 'Fear', zh: '驚門', 'zh-cn': '惊门' }, note: { en: 'Hidden risks or surprises; double-check details.', zh: '主隱藏風險或意外，宜核對細節。', 'zh-cn': '主隐藏风险或意外，宜核对细节。' } },
  { id: 'qian', num: '6', name: { en: 'Qian', zh: '乾', 'zh-cn': '乾' }, element: { en: 'Metal', zh: '金', 'zh-cn': '金' }, star: { en: 'Tian Xin', zh: '天心', 'zh-cn': '天心' }, door: { en: 'Open', zh: '開門', 'zh-cn': '开门' }, note: { en: 'Leadership and decisions; good for authority matters.', zh: '主領導與決策，利於權威事務。', 'zh-cn': '主领导与决策，利于权威事务。' } },
];

const TOPICS = [
  { id: 'career', label: { en: 'Career', zh: '事業', 'zh-cn': '事业' } },
  { id: 'wealth', label: { en: 'Wealth', zh: '財運', 'zh-cn': '财运' } },
  { id: 'relation', label: { en: 'Relationships', zh: '感情', 'zh-cn': '感情' } },
  { id: 'health', label: { en: 'Health', zh: '健康', 'zh-cn': '健康' } },
];

const DATES = [
  { label: { en: 'Today', zh: '今日', 'zh-cn': '今日' }, value: { en: '20 Dec 2026', zh: '2026-12-20', 'zh-cn': '2026-12-20' } },
  { label: { en: 'Tomorrow', zh: '明日', 'zh-cn': '明日' }, value: { en: '21 Dec 2026', zh: '2026-12-21', 'zh-cn': '2026-12-21' } },
  { label: { en: 'Next week', zh: '下週', 'zh-cn': '下周' }, value: { en: '27 Dec 2026', zh: '2026-12-27', 'zh-cn': '2026-12-27' } },
];
const TIMES = ['09:00', '11:00', '14:00', '18:00'];

const txt = (value, locale) => value[locale] || value.en;

export default function QimenPreview({ locale = 'en' }) {
  const [step, setStep] = useState('input'); // input | chart | premium
  const [dateIdx, setDateIdx] = useState(0);
  const [timeIdx, setTimeIdx] = useState(1);
  const [topic, setTopic] = useState('career');
  const [palace, setPalace] = useState(PALACES[6]);
  const [receipt, setReceipt] = useState(false);

  const date = DATES[dateIdx];
  const time = TIMES[timeIdx];
  const topicLabel = txt(TOPICS.find((t) => t.id === topic).label, locale);

  return (
    <Box sx={styles.wrap}>
      <Box sx={styles.topbar}>
        <Text sx={styles.brand}><span aria-hidden="true">☯</span> Qi Men App</Text>
        <Box sx={styles.nav}>
          <button type="button" sx={styles.navBtn} onClick={() => setStep('input')}>
            {L(locale, 'New chart', '新排盤', '新排盘')}
          </button>
          <button type="button" sx={styles.navBtn} onClick={() => setStep('premium')}>
            {L(locale, 'Premium', '進階', '高级')}
          </button>
        </Box>
      </Box>

      {step === 'input' ? (
        <Box sx={styles.section}>
          <Text sx={styles.eyebrow}>{L(locale, 'Nine-palace chart', '九宮格排盤', '九宫格排盘')}</Text>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Choose a date, time and topic', '選擇日期、時間與問題', '选择日期、时间与问题')}</Heading>
          <Text sx={styles.label}>{L(locale, 'Date', '日期', '日期')}</Text>
          <Box sx={styles.chipRow}>
            {DATES.map((item, index) => (
              <button key={item.value.en} type="button" sx={dateIdx === index ? styles.chipActive : styles.chip} onClick={() => setDateIdx(index)}>
                {txt(item.label, locale)}
              </button>
            ))}
          </Box>
          <Text sx={styles.label}>{L(locale, 'Time', '時間', '时间')}</Text>
          <Box sx={styles.chipRow}>
            {TIMES.map((item, index) => (
              <button key={item} type="button" sx={timeIdx === index ? styles.chipActive : styles.chip} onClick={() => setTimeIdx(index)}>
                {item}
              </button>
            ))}
          </Box>
          <Text sx={styles.label}>{L(locale, 'Topic', '主題', '主题')}</Text>
          <Box sx={styles.chipRow}>
            {TOPICS.map((item) => (
              <button key={item.id} type="button" sx={topic === item.id ? styles.chipActive : styles.chip} onClick={() => setTopic(item.id)}>
                {txt(item.label, locale)}
              </button>
            ))}
          </Box>
          <Box sx={styles.summary}>
            <Text sx={styles.summaryTitle}>{txt(date.value, locale)} · {time} · {topicLabel}</Text>
            <Text sx={styles.summaryMeta}>{L(locale, 'Chart engine calculates the nine palaces from shared QMDJ logic.', '排盤引擎按共用奇門遁甲邏輯計算九宮。', '排盘引擎按共用奇门遁甲逻辑计算九宫。')}</Text>
          </Box>
          <button type="button" sx={styles.primaryBtn} onClick={() => setStep('chart')}>
            {L(locale, 'Generate chart', '開始排盤', '开始排盘')} →
          </button>
        </Box>
      ) : null}

      {step === 'chart' ? (
        <Box sx={styles.section}>
          <Text sx={styles.eyebrow}>{txt(date.value, locale)} · {time} · {topicLabel}</Text>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Your nine-palace chart', '你的九宮格', '你的九宫格')}</Heading>
          <Box sx={styles.grid}>
            {PALACES.map((item) => (
              <Box
                key={item.id}
                role="button"
                tabIndex={0}
                sx={palace.id === item.id ? styles.palaceActive : styles.palace}
                onClick={() => setPalace(item)}
                onKeyDown={(e) => { if (e.key === 'Enter') setPalace(item); }}>
                <Text sx={styles.palaceNum}>{item.num} · {txt(item.name, locale)}</Text>
                <Text sx={styles.palaceStar}>{txt(item.star, locale)}</Text>
                <Text sx={styles.palaceDoor}>{txt(item.door, locale)}</Text>
              </Box>
            ))}
          </Box>
          <Box sx={styles.detailCard}>
            <Text sx={styles.detailTitle}>
              {txt(palace.name, locale)} {palace.num} · {txt(palace.element, locale)} · {txt(palace.star, locale)} · {txt(palace.door, locale)}
            </Text>
            <Text as="p" sx={styles.detailText}>{txt(palace.note, locale)}</Text>
          </Box>
          <Box sx={styles.actionsRow}>
            <button type="button" sx={styles.backBtn} onClick={() => setStep('input')}>
              ← {L(locale, 'Change date/time', '更改日期／時間', '更改日期／时间')}
            </button>
            <button type="button" sx={styles.goldBtn} onClick={() => setStep('premium')}>
              {L(locale, 'Unlock deeper reading', '解鎖深入解讀', '解锁深入解读')} →
            </button>
          </Box>
        </Box>
      ) : null}

      {step === 'premium' ? (
        <Box sx={styles.section}>
          <Text sx={styles.eyebrow}>{L(locale, 'Premium access', '進階權限', '高级权限')}</Text>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Premium reading review', '進階解讀審核', '高级解读审核')}</Heading>
          <Text as="p" sx={styles.muted}>
            {L(locale, 'Upload a payment receipt for admin approval to unlock full chart interpretations.', '上載付款收據，經管理員審批後解鎖完整排盤解讀。', '上传付款收据，经管理员审批后解锁完整排盘解读。')}
          </Text>
          <Box sx={styles.uploadBox}>
            <Text sx={styles.uploadIcon}>🧾</Text>
            <Text sx={styles.uploadTitle}>{receipt ? L(locale, 'Receipt uploaded', '收據已上載', '收据已上传') : L(locale, 'Upload receipt', '上載收據', '上传收据')}</Text>
            <Text sx={styles.summaryMeta}>{receipt ? L(locale, 'Pending admin approval', '等待管理員審批', '等待管理员审批') : L(locale, 'JPG or PNG · simulated for preview', 'JPG 或 PNG · 此為預覽模擬', 'JPG 或 PNG · 此为预览模拟')}</Text>
            {!receipt ? (
              <button type="button" sx={styles.goldBtn} onClick={() => setReceipt(true)}>
                {L(locale, 'Choose receipt file', '選擇收據檔案', '选择收据文件')}
              </button>
            ) : (
              <Text sx={styles.pending}>{L(locale, 'Admin will review your receipt in the admin console.', '管理員會在管理後台審核你的收據。', '管理员会在管理后台审核你的收据。')}</Text>
            )}
          </Box>
          <button type="button" sx={styles.backBtn} onClick={() => setStep('chart')}>
            ← {L(locale, 'Back to chart', '返回排盤', '返回排盘')}
          </button>
        </Box>
      ) : null}
    </Box>
  );
}

const styles = {
  wrap: { backgroundColor: C.bg, borderRadius: 14, overflow: 'hidden', border: `1px solid ${C.border}`, fontFamily: 'Ubuntu, sans-serif', color: C.ink },
  topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, px: [3, null, 4], py: 3, backgroundColor: C.panel, borderBottom: `1px solid ${C.border}` },
  brand: { fontWeight: 700, fontSize: 2, color: C.ink },
  nav: { display: 'flex', gap: 2 },
  navBtn: { border: `1px solid ${C.border}`, background: 'transparent', color: C.muted, borderRadius: 16, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { color: C.gold, borderColor: C.gold } },
  section: { p: [3, null, 5] },
  eyebrow: { display: 'block', fontSize: 0, fontWeight: 700, color: C.gold, textTransform: 'uppercase', letterSpacing: '0.8px', mb: 2 },
  h3: { fontSize: [2, null, 3], fontWeight: 700, color: C.ink, mb: 3 },
  muted: { fontSize: 1, lineHeight: 1.7, color: C.muted, mb: 3 },
  label: { display: 'block', fontSize: 0, fontWeight: 700, color: C.muted, mb: 2, mt: 3, textTransform: 'uppercase', letterSpacing: '0.5px' },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 2 },
  chip: { px: 3, py: 2, borderRadius: 18, border: `1px solid ${C.border}`, backgroundColor: C.panel, color: C.ink, fontSize: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { borderColor: C.gold } },
  chipActive: { px: 3, py: 2, borderRadius: 18, border: `1px solid ${C.gold}`, backgroundColor: C.gold, color: '#1a1333', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  summary: { mt: 4, p: 3, borderRadius: 12, backgroundColor: C.panel, border: `1px solid ${C.border}` },
  summaryTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink },
  summaryMeta: { display: 'block', fontSize: 0, color: C.muted, lineHeight: 1.6, mt: 1 },
  primaryBtn: { mt: 4, border: 'none', backgroundColor: C.gold, color: '#1a1333', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  goldBtn: { border: 'none', backgroundColor: C.gold, color: '#1a1333', borderRadius: 22, px: 4, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  backBtn: { border: `1px solid ${C.border}`, backgroundColor: 'transparent', color: C.muted, borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', mt: 3 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, mb: 3 },
  palace: { minHeight: 74, p: 2, borderRadius: 10, backgroundColor: C.panel, border: `1px solid ${C.border}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', '&:hover': { borderColor: C.gold } },
  palaceActive: { minHeight: 74, p: 2, borderRadius: 10, backgroundColor: C.soft, border: `2px solid ${C.gold}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  palaceNum: { fontSize: 0, fontWeight: 700, color: C.gold },
  palaceStar: { fontSize: 1, fontWeight: 700, color: C.ink, mt: 1 },
  palaceDoor: { fontSize: 0, color: C.muted },
  detailCard: { p: 3, borderRadius: 12, backgroundColor: C.panel, border: `1px solid ${C.border}`, mb: 2 },
  detailTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.gold, mb: 1 },
  detailText: { fontSize: 1, lineHeight: 1.7, color: C.ink, m: 0 },
  actionsRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mt: 3 },
  uploadBox: { p: 4, borderRadius: 14, border: `1px dashed ${C.border}`, backgroundColor: C.panel, textAlign: 'center', mb: 2 },
  uploadIcon: { fontSize: '32px', display: 'block', mb: 2 },
  uploadTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink, mb: 1 },
  pending: { display: 'block', fontSize: 0, color: C.gold, fontWeight: 700, mt: 2 },
};
