/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const C = {
  bg: '#f7f2ed',
  primary: '#a67c52',
  primaryDark: '#8c6239',
  dark: '#5c3d2e',
  muted: '#7c6f62',
  border: '#e5d6c3',
  soft: '#efe5d9',
  green: '#2f7d4f',
  greenBg: '#e8f5ec',
};

const COPY = {
  en: {
    brand: 'Pet Care',
    brandSub: 'Hong Kong',
    nav: ['Home', 'Providers', 'Bookings', 'Chat'],
    heroTitle: 'Trusted Pet Care for Your Furry Family',
    heroDesc: 'Connect with verified grooming and sitting professionals across Hong Kong.',
    findCare: 'Find Pet Care',
    servicesTitle: 'Our Services',
    servicesDesc: 'Professional pet care tailored to your pet’s needs.',
    services: [
      { id: 'grooming', icon: '🧴', title: 'Pet Grooming', desc: 'Bath, nail trim, ear cleaning, blow dry and more.', from: 380 },
      { id: 'sitter', icon: '🐾', title: 'Pet Sitter', desc: 'Feeding, litter cleaning, play, walk and overnight stay.', from: 320 },
      { id: 'extra', icon: '🧼', title: 'Extra Care', desc: 'Spa, skin care, breed styling and extra pampering.', from: 420 },
    ],
    steps: ['Service', 'Provider', 'Schedule', 'Confirm'],
    chooseService: 'Choose a service',
    chooseProvider: 'Choose a verified provider',
    providersFor: 'Providers for',
    verified: 'Verified',
    reviews: 'reviews',
    from: 'From',
    viewPackages: 'View packages →',
    choosePackage: 'Choose a package',
    bookNow: 'Book now',
    back: '← Back',
    scheduleTitle: 'Schedule your booking',
    selectDate: 'Select date',
    selectTime: 'Select time',
    choosePet: 'Choose your pet',
    district: 'District',
    notes: 'Notes for the provider',
    notesPlaceholder: 'Anything the provider should know?',
    confirmBooking: 'Confirm booking',
    total: 'Total',
    confirmedTitle: 'Booking confirmed',
    confirmedText: 'Your booking request has been sent to your provider.',
    reference: 'Booking reference',
    chatProvider: 'Chat with provider',
    bookAnother: 'Book another service',
    chatTitle: 'Chat with provider',
    online: 'Usually replies within 5 min',
    providerMsg: 'Hi! I’ve received your booking for Milo. See you on Saturday at 10:00.',
    quickReplies: ['Thanks!', 'Can I add nail trimming?', 'See you then'],
    replyMsg: 'Sure — I’ve noted that for you. See you soon! 🐾',
    you: 'You',
    dates: [
      { day: 'Sat', date: '14', label: 'Sat 14' },
      { day: 'Sun', date: '15', label: 'Sun 15' },
      { day: 'Mon', date: '16', label: 'Mon 16' },
      { day: 'Tue', date: '17', label: 'Tue 17' },
    ],
    times: ['10:00', '11:30', '14:00', '16:30'],
    pets: ['Milo · Golden Retriever', 'Luna · British Shorthair'],
    districts: ['Central', 'Wan Chai', 'Mong Kok', 'Causeway Bay'],
    packages: {
      basic: { name: 'Basic care', desc: 'Essential service for one pet', price: 380 },
      full: { name: 'Full care', desc: 'Complete service with extra pampering', price: 560 },
      deluxe: { name: 'Deluxe care', desc: 'Full care plus spa add-on', price: 720 },
    },
    providers: [
      { id: 'pawfect', name: 'Pawfect Grooming', district: 'Mong Kok', years: 6, rating: 4.9, reviews: 128, icon: '✂️', services: ['grooming', 'extra'] },
      { id: 'happytails', name: 'Happy Tails Sitter', district: 'Central', years: 4, rating: 4.8, reviews: 86, icon: '🐕', services: ['sitter'] },
      { id: 'furryfriends', name: 'Furry Friends Studio', district: 'Causeway Bay', years: 7, rating: 4.9, reviews: 74, icon: '🐩', services: ['grooming', 'extra', 'sitter'] },
      { id: 'islandpet', name: 'Island Pet Care', district: 'Wan Chai', years: 5, rating: 4.7, reviews: 52, icon: '🐈', services: ['sitter'] },
    ],
  },
  zh: {
    brand: '寵物護理',
    brandSub: '香港',
    nav: ['首頁', '服務者', '預約', '對話'],
    heroTitle: '為你的毛孩提供可信賴的寵物護理',
    heroDesc: '連接香港已認證的寵物美容與托管專業人士。',
    findCare: '尋找寵物護理',
    servicesTitle: '我們的服務',
    servicesDesc: '按你寵物的需要提供專業護理。',
    services: [
      { id: 'grooming', icon: '🧴', title: '寵物美容', desc: '洗澡、剪甲、清耳、吹乾等。', from: 380 },
      { id: 'sitter', icon: '🐾', title: '寵物保姆', desc: '餵食、清理、玩耍、散步與過夜照顧。', from: 320 },
      { id: 'extra', icon: '🧼', title: '額外護理', desc: '水療、皮膚護理、造型與額外呵護。', from: 420 },
    ],
    steps: ['服務', '服務者', '時間', '確認'],
    chooseService: '選擇服務',
    chooseProvider: '選擇已認證服務者',
    providersFor: '服務者：',
    verified: '已認證',
    reviews: '評價',
    from: '由',
    viewPackages: '查看套餐 →',
    choosePackage: '選擇套餐',
    bookNow: '立即預約',
    back: '← 返回',
    scheduleTitle: '安排預約',
    selectDate: '選擇日期',
    selectTime: '選擇時間',
    choosePet: '選擇寵物',
    district: '地區',
    notes: '給服務者的備註',
    notesPlaceholder: '有甚麼需要服務者知道？',
    confirmBooking: '確認預約',
    total: '總計',
    confirmedTitle: '預約已確認',
    confirmedText: '你的預約請求已發送給服務者。',
    reference: '預約編號',
    chatProvider: '與服務者對話',
    bookAnother: '預約其他服務',
    chatTitle: '與服務者對話',
    online: '通常 5 分鐘內回覆',
    providerMsg: '你好！已收到你為 Milo 的預約，星期六 10:00 見。',
    quickReplies: ['謝謝！', '可以加剪甲嗎？', '到時見'],
    replyMsg: '沒問題，已為你備註，到時見！🐾',
    you: '你',
    dates: [
      { day: '六', date: '14', label: '週六 14' },
      { day: '日', date: '15', label: '週日 15' },
      { day: '一', date: '16', label: '週一 16' },
      { day: '二', date: '17', label: '週二 17' },
    ],
    times: ['10:00', '11:30', '14:00', '16:30'],
    pets: ['Milo · 金毛尋回犬', 'Luna · 英國短毛貓'],
    districts: ['中環', '灣仔', '旺角', '銅鑼灣'],
    packages: {
      basic: { name: '基本護理', desc: '一隻寵物的基本服務', price: 380 },
      full: { name: '全面護理', desc: '完整服務與額外呵護', price: 560 },
      deluxe: { name: '尊尚護理', desc: '全面護理加水療附加', price: 720 },
    },
    providers: [
      { id: 'pawfect', name: 'Pawfect Grooming', district: '旺角', years: 6, rating: 4.9, reviews: 128, icon: '✂️', services: ['grooming', 'extra'] },
      { id: 'happytails', name: 'Happy Tails Sitter', district: '中環', years: 4, rating: 4.8, reviews: 86, icon: '🐕', services: ['sitter'] },
      { id: 'furryfriends', name: 'Furry Friends Studio', district: '銅鑼灣', years: 7, rating: 4.9, reviews: 74, icon: '🐩', services: ['grooming', 'extra', 'sitter'] },
      { id: 'islandpet', name: 'Island Pet Care', district: '灣仔', years: 5, rating: 4.7, reviews: 52, icon: '🐈', services: ['sitter'] },
    ],
  },
  'zh-cn': {
    brand: '宠物护理',
    brandSub: '香港',
    nav: ['首页', '服务者', '预约', '聊天'],
    heroTitle: '为你的毛孩子提供可信赖的宠物护理',
    heroDesc: '连接香港已认证的宠物美容与托管专业人士。',
    findCare: '寻找宠物护理',
    servicesTitle: '我们的服务',
    servicesDesc: '按你宠物的需要提供专业护理。',
    services: [
      { id: 'grooming', icon: '🧴', title: '宠物美容', desc: '洗澡、剪甲、清耳、吹干等。', from: 380 },
      { id: 'sitter', icon: '🐾', title: '宠物保姆', desc: '喂食、清理、玩耍、散步与过夜照顾。', from: 320 },
      { id: 'extra', icon: '🧼', title: '额外护理', desc: '水疗、皮肤护理、造型与额外呵护。', from: 420 },
    ],
    steps: ['服务', '服务者', '时间', '确认'],
    chooseService: '选择服务',
    chooseProvider: '选择已认证服务者',
    providersFor: '服务者：',
    verified: '已认证',
    reviews: '评价',
    from: '起',
    viewPackages: '查看套餐 →',
    choosePackage: '选择套餐',
    bookNow: '立即预约',
    back: '← 返回',
    scheduleTitle: '安排预约',
    selectDate: '选择日期',
    selectTime: '选择时间',
    choosePet: '选择宠物',
    district: '地区',
    notes: '给服务者的备注',
    notesPlaceholder: '有什么需要服务者知道？',
    confirmBooking: '确认预约',
    total: '总计',
    confirmedTitle: '预约已确认',
    confirmedText: '你的预约请求已发送给服务者。',
    reference: '预约编号',
    chatProvider: '与服务者聊天',
    bookAnother: '预约其他服务',
    chatTitle: '与服务者聊天',
    online: '通常 5 分钟内回复',
    providerMsg: '你好！已收到你为 Milo 的预约，星期六 10:00 见。',
    quickReplies: ['谢谢！', '可以加剪甲吗？', '到时见'],
    replyMsg: '没问题，已为你备注，到时见！🐾',
    you: '你',
    dates: [
      { day: '六', date: '14', label: '周六 14' },
      { day: '日', date: '15', label: '周日 15' },
      { day: '一', date: '16', label: '周一 16' },
      { day: '二', date: '17', label: '周二 17' },
    ],
    times: ['10:00', '11:30', '14:00', '16:30'],
    pets: ['Milo · 金毛寻回犬', 'Luna · 英国短毛猫'],
    districts: ['中环', '湾仔', '旺角', '铜锣湾'],
    packages: {
      basic: { name: '基本护理', desc: '一只宠物的基本服务', price: 380 },
      full: { name: '全面护理', desc: '完整服务与额外呵护', price: 560 },
      deluxe: { name: '尊尚护理', desc: '全面护理加水疗附加', price: 720 },
    },
    providers: [
      { id: 'pawfect', name: 'Pawfect Grooming', district: '旺角', years: 6, rating: 4.9, reviews: 128, icon: '✂️', services: ['grooming', 'extra'] },
      { id: 'happytails', name: 'Happy Tails Sitter', district: '中环', years: 4, rating: 4.8, reviews: 86, icon: '🐕', services: ['sitter'] },
      { id: 'furryfriends', name: 'Furry Friends Studio', district: '铜锣湾', years: 7, rating: 4.9, reviews: 74, icon: '🐩', services: ['grooming', 'extra', 'sitter'] },
      { id: 'islandpet', name: 'Island Pet Care', district: '湾仔', years: 5, rating: 4.7, reviews: 52, icon: '🐈', services: ['sitter'] },
    ],
  },
};

export default function PetCarePreview({ locale = 'en' }) {
  const c = COPY[locale] || COPY.en;
  const [view, setView] = useState('home'); // home | provider | package | schedule | confirmed | chat
  const [serviceId, setServiceId] = useState('grooming');
  const [providerId, setProviderId] = useState('pawfect');
  const [packageId, setPackageId] = useState('full');
  const [dateIdx, setDateIdx] = useState(0);
  const [timeIdx, setTimeIdx] = useState(0);
  const [petIdx, setPetIdx] = useState(0);
  const [districtIdx, setDistrictIdx] = useState(0);
  const [notes, setNotes] = useState('');
  const [chat, setChat] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);

  const service = c.services.find((item) => item.id === serviceId) || c.services[0];
  const provider = c.providers.find((item) => item.id === providerId) || c.providers[0];
  const pkg = c.packages[packageId];
  const date = c.dates[dateIdx];
  const time = c.times[timeIdx];
  const pet = c.pets[petIdx];
  const district = c.districts[districtIdx];

  const go = (next, step) => {
    setView(next);
    if (typeof step === 'number') setStepIndex(step);
  };

  return (
    <Box sx={styles.wrap}>
      <Box sx={styles.topbar}>
        <Text sx={styles.brand}>
          <span aria-hidden="true">🐾</span> {c.brand}
          <Text as="span" sx={styles.brandSub}>{c.brandSub}</Text>
        </Text>
        <Box sx={styles.nav}>
          {c.nav.map((item, index) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                if (index === 0) go('home', 0);
                if (index === 1) go('provider', 1);
                if (index === 2) go('confirmed', 3);
                if (index === 3) go('chat', 3);
              }}
              sx={view === ['home', 'provider', 'confirmed', 'chat'][index] ? styles.navItemActive : styles.navItem}>
              {item}
            </button>
          ))}
        </Box>
      </Box>

      <Box sx={styles.steps}>
        {c.steps.map((step, index) => (
          <Box key={step} sx={index <= stepIndex ? styles.stepActive : styles.step}>
            <Text as="span" sx={styles.stepNum}>{index + 1}</Text>
            <Text>{step}</Text>
          </Box>
        ))}
      </Box>

      {view === 'home' ? (
        <Box>
          <Box sx={styles.hero}>
            <Text sx={styles.heroEyebrow}>{c.brandSub} · {c.brand}</Text>
            <Heading as="h3" sx={styles.heroTitle}>{c.heroTitle}</Heading>
            <Text as="p" sx={styles.heroDesc}>{c.heroDesc}</Text>
            <button type="button" sx={styles.ctaBtn} onClick={() => go('provider', 1)}>
              {c.findCare} →
            </button>
          </Box>
          <Box sx={styles.section}>
            <Heading as="h4" sx={styles.h4}>{c.servicesTitle}</Heading>
            <Text as="p" sx={styles.smallMuted}>{c.servicesDesc}</Text>
            <Box sx={styles.serviceGrid}>
              {c.services.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  sx={serviceId === item.id ? styles.serviceCardActive : styles.serviceCard}
                  onClick={() => {
                    setServiceId(item.id);
                    const first = c.providers.find((p) => p.services.includes(item.id));
                    if (first) setProviderId(first.id);
                    go('provider', 1);
                  }}>
                  <Text sx={styles.serviceIcon}>{item.icon}</Text>
                  <Text sx={styles.serviceTitle}>{item.title}</Text>
                  <Text as="p" sx={styles.serviceDesc}>{item.desc}</Text>
                  <Text sx={styles.serviceFrom}>{c.from} HK${item.from}</Text>
                </button>
              ))}
            </Box>
          </Box>
        </Box>
      ) : null}

      {view === 'provider' ? (
        <Box sx={styles.section}>
          <Text as="p" sx={styles.eyebrow}>{c.chooseService}: {service.title}</Text>
          <Heading as="h4" sx={styles.h4}>{c.chooseProvider}</Heading>
          <Box sx={styles.providerGrid}>
            {c.providers
              .filter((item) => item.services.includes(serviceId) || serviceId === 'extra')
              .map((item) => (
                <Box
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  sx={providerId === item.id ? styles.providerCardActive : styles.providerCard}
                  onClick={() => {
                    setProviderId(item.id);
                    go('package', 2);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setProviderId(item.id);
                      go('package', 2);
                    }
                  }}>
                  <Box sx={styles.providerAvatar}>{item.icon}</Box>
                  <Box sx={styles.providerInfo}>
                    <Text sx={styles.providerName}>{item.name}</Text>
                    <Text sx={styles.providerMeta}>{item.district} · {item.years} yrs · ⭐ {item.rating} ({item.reviews} {c.reviews})</Text>
                    <Text sx={styles.verified}>✓ {c.verified}</Text>
                  </Box>
                  <Text sx={styles.providerArrow}>→</Text>
                </Box>
              ))}
          </Box>
          <button type="button" sx={styles.backBtn} onClick={() => go('home', 0)}>{c.back}</button>
        </Box>
      ) : null}

      {view === 'package' ? (
        <Box sx={styles.section}>
          <Text as="p" sx={styles.eyebrow}>{provider.name} · {provider.district}</Text>
          <Heading as="h4" sx={styles.h4}>{c.choosePackage}</Heading>
          <Box sx={styles.packageGrid}>
            {Object.entries(c.packages).map(([key, item]) => (
              <Box
                key={key}
                role="button"
                tabIndex={0}
                sx={packageId === key ? styles.packageCardActive : styles.packageCard}
                onClick={() => {
                  setPackageId(key);
                  go('schedule', 2);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setPackageId(key);
                    go('schedule', 2);
                  }
                }}>
                <Text sx={styles.packageName}>{item.name}</Text>
                <Text as="p" sx={styles.packageDesc}>{item.desc}</Text>
                <Text sx={styles.packagePrice}>HK${item.price}</Text>
              </Box>
            ))}
          </Box>
          <button type="button" sx={styles.backBtn} onClick={() => go('provider', 1)}>{c.back}</button>
        </Box>
      ) : null}

      {view === 'schedule' ? (
        <Box sx={styles.section}>
          <Heading as="h4" sx={styles.h4}>{c.scheduleTitle}</Heading>
          <Text sx={styles.fieldLabel}>{c.selectDate}</Text>
          <Box sx={styles.chipRow}>
            {c.dates.map((item, index) => (
              <button key={item.label} type="button" onClick={() => setDateIdx(index)} sx={dateIdx === index ? styles.chipActive : styles.chip}>
                <Text sx={styles.chipDay}>{item.day}</Text>
                <Text sx={styles.chipDate}>{item.date}</Text>
              </button>
            ))}
          </Box>
          <Text sx={styles.fieldLabel}>{c.selectTime}</Text>
          <Box sx={styles.chipRow}>
            {c.times.map((item, index) => (
              <button key={item} type="button" onClick={() => setTimeIdx(index)} sx={timeIdx === index ? styles.timeChipActive : styles.timeChip}>
                {item}
              </button>
            ))}
          </Box>
          <Text sx={styles.fieldLabel}>{c.choosePet}</Text>
          <Box sx={styles.chipRow}>
            {c.pets.map((item, index) => (
              <button key={item} type="button" onClick={() => setPetIdx(index)} sx={petIdx === index ? styles.chipActive : styles.chip}>
                {item}
              </button>
            ))}
          </Box>
          <Text sx={styles.fieldLabel}>{c.district}</Text>
          <Box sx={styles.chipRow}>
            {c.districts.map((item, index) => (
              <button key={item} type="button" onClick={() => setDistrictIdx(index)} sx={districtIdx === index ? styles.chipActive : styles.chip}>
                {item}
              </button>
            ))}
          </Box>
          <Text sx={styles.fieldLabel}>{c.notes}</Text>
          <Box
            as="textarea"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={c.notesPlaceholder}
            sx={styles.textarea}
          />
          <Box sx={styles.summaryBar}>
            <Box>
              <Text sx={styles.summaryTitle}>{service.title} · {pkg.name}</Text>
              <Text sx={styles.summaryMeta}>{date.label} · {time} · {pet} · {provider.name}</Text>
            </Box>
            <Text sx={styles.totalPrice}>HK${pkg.price}</Text>
          </Box>
          <Box sx={styles.actionsRow}>
            <button type="button" sx={styles.backBtn} onClick={() => go('package', 2)}>{c.back}</button>
            <button type="button" sx={styles.ctaBtn} onClick={() => go('confirmed', 3)}>{c.confirmBooking} →</button>
          </Box>
        </Box>
      ) : null}

      {view === 'confirmed' ? (
        <Box sx={styles.section}>
          <Box sx={styles.successCard}>
            <Text sx={styles.successIcon}>✓</Text>
            <Heading as="h4" sx={styles.h4}>{c.confirmedTitle}</Heading>
            <Text as="p" sx={styles.smallMuted}>{c.confirmedText}</Text>
            <Text sx={styles.reference}>{c.reference}: CPK-2401</Text>
            <Box sx={styles.bookingSummary}>
              <Text sx={styles.summaryTitle}>{service.title} · {pkg.name}</Text>
              <Text sx={styles.summaryMeta}>{date.label} · {time}</Text>
              <Text sx={styles.summaryMeta}>{pet} · {district}</Text>
              <Text sx={styles.summaryMeta}>{provider.name} · ⭐ {provider.rating}</Text>
              <Text sx={styles.totalPrice}>HK${pkg.price}</Text>
            </Box>
            <Box sx={styles.actionsRow}>
              <button type="button" sx={styles.ctaBtn} onClick={() => { setChat([]); go('chat', 3); }}>
                {c.chatProvider} →
              </button>
              <button type="button" sx={styles.backBtn} onClick={() => go('home', 0)}>{c.bookAnother}</button>
            </Box>
          </Box>
        </Box>
      ) : null}

      {view === 'chat' ? (
        <Box sx={styles.section}>
          <Box sx={styles.chatHeader}>
            <Box sx={styles.providerAvatarSmall}>{provider.icon}</Box>
            <Box>
              <Heading as="h4" sx={styles.chatTitle}>{provider.name}</Heading>
              <Text sx={styles.onlineDot}>● {c.online}</Text>
            </Box>
          </Box>
          <Box sx={styles.chatBox}>
            <Box sx={styles.msgIn}>
              <Text sx={styles.msgBubbleIn}>{c.providerMsg}</Text>
            </Box>
            {chat.map((item, index) => (
              <Box key={index} sx={styles.msgOut}>
                <Text sx={styles.msgBubbleOut}>{item}</Text>
              </Box>
            ))}
            {chat.length > 0 ? (
              <Box sx={styles.msgIn}>
                <Text sx={styles.msgBubbleIn}>{c.replyMsg}</Text>
              </Box>
            ) : null}
          </Box>
          <Box sx={styles.quickRow}>
            {c.quickReplies.map((reply) => (
              <button key={reply} type="button" sx={styles.quickChip} onClick={() => setChat([...chat, reply])}>
                {reply}
              </button>
            ))}
          </Box>
          <button type="button" sx={styles.backBtn} onClick={() => go('confirmed', 3)}>{c.back}</button>
        </Box>
      ) : null}
    </Box>
  );
}

const styles = {
  wrap: {
    backgroundColor: C.bg,
    borderRadius: 14,
    overflow: 'hidden',
    border: '1px solid',
    borderColor: C.border,
    fontFamily: 'Ubuntu, sans-serif',
    color: C.dark,
  },
  topbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    px: [3, null, 4],
    py: 3,
    backgroundColor: '#fff',
    borderBottom: '1px solid',
    borderBottomColor: C.border,
  },
  brand: {
    fontWeight: 700,
    fontSize: 2,
    color: C.dark,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  },
  brandSub: {
    fontSize: 0,
    fontWeight: 600,
    color: C.primary,
    marginLeft: '6px',
  },
  nav: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  navItem: {
    border: 'none',
    background: 'transparent',
    color: C.muted,
    fontSize: 0,
    fontWeight: 600,
    cursor: 'pointer',
    padding: '6px 8px',
    fontFamily: 'Ubuntu, sans-serif',
  },
  navItemActive: {
    border: 'none',
    background: C.soft,
    color: C.dark,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    padding: '6px 10px',
    borderRadius: 14,
    fontFamily: 'Ubuntu, sans-serif',
  },
  steps: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    px: [3, null, 4],
    py: 2,
    backgroundColor: '#fff',
    borderBottom: '1px solid',
    borderBottomColor: C.border,
  },
  step: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontSize: 0,
    fontWeight: 600,
    color: '#a89a8c',
    padding: '4px 8px',
  },
  stepActive: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontSize: 0,
    fontWeight: 700,
    color: C.dark,
    padding: '4px 8px',
    backgroundColor: C.soft,
    borderRadius: 14,
  },
  stepNum: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    borderRadius: '50%',
    backgroundColor: C.primary,
    color: '#fff',
    fontSize: 0,
    fontWeight: 700,
  },
  hero: {
    px: [4, null, 6],
    py: [5, null, 6],
    backgroundColor: '#f2e9df',
    textAlign: 'center',
    borderBottom: '1px solid',
    borderBottomColor: C.border,
  },
  heroEyebrow: {
    fontSize: 0,
    fontWeight: 700,
    color: C.primary,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    mb: 2,
  },
  heroTitle: {
    fontSize: ['24px', null, '30px'],
    fontWeight: 700,
    color: C.dark,
    lineHeight: 1.25,
    mb: 3,
  },
  heroDesc: {
    fontSize: 1,
    lineHeight: 1.7,
    color: C.muted,
    maxWidth: '560px',
    mx: 'auto',
    mb: 4,
  },
  ctaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: C.primary,
    color: '#fff',
    fontSize: 1,
    fontWeight: 700,
    padding: '11px 22px',
    borderRadius: 24,
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: C.primaryDark },
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    border: '1px solid',
    borderColor: C.border,
    cursor: 'pointer',
    backgroundColor: '#fff',
    color: C.muted,
    fontSize: 0,
    fontWeight: 700,
    padding: '9px 16px',
    borderRadius: 20,
    fontFamily: 'Ubuntu, sans-serif',
  },
  section: {
    px: [3, null, 5],
    py: [4, null, 5],
  },
  h4: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: C.dark,
    mb: 2,
  },
  eyebrow: {
    fontSize: 0,
    fontWeight: 700,
    color: C.primary,
    letterSpacing: '0.6px',
    textTransform: 'uppercase',
    mb: 2,
  },
  smallMuted: {
    fontSize: 0,
    color: C.muted,
    lineHeight: 1.6,
    mb: 3,
  },
  serviceGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', 'repeat(3, 1fr)'],
    gap: 3,
    mt: 3,
  },
  serviceCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    p: 3,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 14,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    transition: 'all 0.2s',
    '&:hover': { borderColor: C.primary, transform: 'translateY(-2px)' },
  },
  serviceCardActive: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    p: 3,
    backgroundColor: '#fff',
    border: '2px solid',
    borderColor: C.primary,
    borderRadius: 14,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  serviceIcon: {
    fontSize: '26px',
    lineHeight: 1,
    mb: 2,
  },
  serviceTitle: {
    fontWeight: 700,
    color: C.dark,
    fontSize: 1,
    mb: 1,
  },
  serviceDesc: {
    fontSize: 0,
    color: C.muted,
    lineHeight: 1.6,
    m: 0,
    mb: 2,
    flex: 1,
  },
  serviceFrom: {
    fontSize: 0,
    fontWeight: 700,
    color: C.primary,
  },
  providerGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 3,
    mt: 3,
  },
  providerCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    p: 3,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    '&:hover': { borderColor: C.primary, transform: 'translateY(-2px)' },
  },
  providerCardActive: {
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    p: 3,
    backgroundColor: '#fff',
    border: '2px solid',
    borderColor: C.primary,
    borderRadius: 14,
    cursor: 'pointer',
  },
  providerAvatar: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    backgroundColor: C.soft,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    flexShrink: 0,
  },
  providerAvatarSmall: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    backgroundColor: C.soft,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    flexShrink: 0,
  },
  providerInfo: {
    flex: 1,
    minWidth: 0,
  },
  providerName: {
    display: 'block',
    fontWeight: 700,
    color: C.dark,
    fontSize: 1,
  },
  providerMeta: {
    display: 'block',
    fontSize: 0,
    color: C.muted,
    mt: 1,
  },
  verified: {
    display: 'inline-block',
    fontSize: 0,
    fontWeight: 700,
    color: C.green,
    backgroundColor: C.greenBg,
    borderRadius: 10,
    px: 2,
    py: '2px',
    mt: 1,
  },
  providerArrow: {
    color: C.primary,
    fontWeight: 700,
    fontSize: 2,
  },
  packageGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(3, 1fr)'],
    gap: 3,
    mt: 3,
    mb: 4,
  },
  packageCard: {
    textAlign: 'left',
    p: 3,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 14,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { borderColor: C.primary },
  },
  packageCardActive: {
    textAlign: 'left',
    p: 3,
    backgroundColor: '#fff',
    border: '2px solid',
    borderColor: C.primary,
    borderRadius: 14,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  packageName: {
    display: 'block',
    fontWeight: 700,
    color: C.dark,
    fontSize: 1,
    mb: 1,
  },
  packageDesc: {
    fontSize: 0,
    color: C.muted,
    lineHeight: 1.6,
    m: 0,
    mb: 2,
    minHeight: '38px',
  },
  packagePrice: {
    display: 'block',
    fontWeight: 700,
    color: C.primary,
    fontSize: 1,
  },
  fieldLabel: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: C.dark,
    mb: 2,
    mt: 3,
  },
  chipRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  chip: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1px',
    px: 3,
    py: 2,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 12,
    cursor: 'pointer',
    color: C.dark,
    fontSize: 0,
    fontWeight: 600,
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { borderColor: C.primary },
  },
  chipActive: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1px',
    px: 3,
    py: 2,
    backgroundColor: C.soft,
    border: '2px solid',
    borderColor: C.primary,
    borderRadius: 12,
    cursor: 'pointer',
    color: C.dark,
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu, sans-serif',
  },
  chipDay: {
    fontSize: 0,
    color: C.muted,
  },
  chipDate: {
    fontSize: 1,
    fontWeight: 700,
    color: C.dark,
  },
  timeChip: {
    px: 3,
    py: 2,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 20,
    cursor: 'pointer',
    color: C.dark,
    fontSize: 0,
    fontWeight: 600,
    fontFamily: 'Ubuntu, sans-serif',
  },
  timeChipActive: {
    px: 3,
    py: 2,
    backgroundColor: C.primary,
    border: '1px solid',
    borderColor: C.primary,
    borderRadius: 20,
    cursor: 'pointer',
    color: '#fff',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu, sans-serif',
  },
  textarea: {
    width: '100%',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 10,
    p: 2,
    fontFamily: 'Ubuntu, sans-serif',
    fontSize: 0,
    color: C.dark,
    backgroundColor: '#fff',
    resize: 'vertical',
  },
  summaryBar: {
    mt: 4,
    p: 3,
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 3,
    flexWrap: 'wrap',
  },
  summaryTitle: {
    display: 'block',
    fontWeight: 700,
    color: C.dark,
    fontSize: 1,
  },
  summaryMeta: {
    display: 'block',
    fontSize: 0,
    color: C.muted,
    mt: 1,
    lineHeight: 1.5,
  },
  totalPrice: {
    fontWeight: 700,
    color: C.primary,
    fontSize: 2,
  },
  actionsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    mt: 4,
  },
  successCard: {
    textAlign: 'center',
    p: [4, null, 5],
    backgroundColor: '#fff',
    border: '1px solid',
    borderColor: C.border,
    borderRadius: 16,
  },
  successIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: '50%',
    backgroundColor: C.greenBg,
    color: C.green,
    fontSize: 2,
    fontWeight: 700,
    mb: 2,
  },
  reference: {
    display: 'inline-block',
    fontSize: 0,
    fontWeight: 700,
    color: C.primary,
    backgroundColor: C.soft,
    px: 3,
    py: 1,
    borderRadius: 14,
    mb: 3,
  },
  bookingSummary: {
    textAlign: 'left',
    maxWidth: '420px',
    mx: 'auto',
    p: 3,
    backgroundColor: C.bg,
    borderRadius: 12,
    border: '1px solid',
    borderColor: C.border,
    mb: 3,
  },
  chatHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    pb: 3,
    mb: 3,
    borderBottom: '1px solid',
    borderBottomColor: C.border,
  },
  chatTitle: {
    fontSize: 1,
    fontWeight: 700,
    color: C.dark,
    m: 0,
  },
  onlineDot: {
    fontSize: 0,
    color: C.green,
    fontWeight: 600,
  },
  chatBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    minHeight: '150px',
    p: 3,
    backgroundColor: '#fff',
    borderRadius: 12,
    border: '1px solid',
    borderColor: C.border,
  },
  msgIn: {
    display: 'flex',
    justifyContent: 'flex-start',
  },
  msgOut: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  msgBubbleIn: {
    display: 'inline-block',
    maxWidth: '80%',
    p: 2,
    backgroundColor: C.soft,
    color: C.dark,
    borderRadius: '12px 12px 12px 2px',
    fontSize: 0,
    lineHeight: 1.6,
  },
  msgBubbleOut: {
    display: 'inline-block',
    maxWidth: '80%',
    p: 2,
    backgroundColor: C.primary,
    color: '#fff',
    borderRadius: '12px 12px 2px 12px',
    fontSize: 0,
    lineHeight: 1.6,
  },
  quickRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    mt: 3,
    mb: 3,
  },
  quickChip: {
    px: 3,
    py: 2,
    borderRadius: 16,
    border: '1px solid',
    borderColor: C.border,
    backgroundColor: '#fff',
    color: C.dark,
    fontSize: 0,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { borderColor: C.primary, color: C.primary },
  },
};
