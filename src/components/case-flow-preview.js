/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading } from 'theme-ui';

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const ACCENTS = {
  Booking: '#0E7490',
  'Cloud System': '#2563EB',
  Membership: '#7C3AED',
  eCommerce: '#DB2777',
  'Order Placement': '#F97316',
  'Web/Website': '#0EA5E9',
  'Mobile App': '#10B981',
  Attendance: '#14B8A6',
  'Visitor Management': '#6366F1',
  Blockchain: '#8B5CF6',
  Loyalty: '#F59E0B',
  Inventory: '#64748B',
  Logistics: '#0284C7',
  'Data & Analytics': '#06B6D4',
  Payment: '#16A34A',
  Ticketing: '#E11D48',
};

const TAG_ICONS = {
  Booking: '📅',
  'Cloud System': '☁️',
  Membership: '💳',
  eCommerce: '🛍️',
  'Order Placement': '🧾',
  'Web/Website': '🌐',
  'Mobile App': '📱',
  Attendance: '✅',
  'Visitor Management': '🪪',
  Blockchain: '⛓️',
  Loyalty: '🎁',
  Inventory: '📦',
  Logistics: '🚚',
  'Data & Analytics': '📊',
  Payment: '💳',
  Ticketing: '🎫',
};

const localData = (demoCopy, tag, locale) => {
  const entry = demoCopy && demoCopy[tag];
  if (!entry) return {};
  return entry[locale] || entry.en || {};
};

const Shell = ({ title, typeLabel, accent, children, steps, currentStep }) => (
  <Box sx={styles.wrap}>
    <Box sx={{ ...styles.topbar, background: `linear-gradient(135deg, #04211f 0%, ${accent} 140%)` }}>
      <Box sx={{ minWidth: 0 }}>
        <Text sx={styles.eyebrow}>{typeLabel}</Text>
        <Heading as="h4" sx={styles.shellTitle}>{title}</Heading>
      </Box>
      <Text sx={styles.shellIcon}>{TAG_ICONS[typeLabel] || '✨'}</Text>
    </Box>
    {steps ? (
      <Box sx={styles.steps}>
        {steps.map((label, index) => (
          <Box key={label} sx={index <= currentStep ? styles.stepActive : styles.step}>
            <Text as="span" sx={styles.stepDot}>{index + 1}</Text>
            <Text>{label}</Text>
          </Box>
        ))}
      </Box>
    ) : null}
    <Box sx={styles.content}>{children}</Box>
  </Box>
);

function SelectFlow({ item, locale, data, tag, accent, tagNames, config }) {
  const options = config.options && config.options.length ? config.options : [{ name: item.title, meta: '' }];
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(0);
  const [detail, setDetail] = useState(0);
  const [multi, setMulti] = useState(1);
  const [name, setName] = useState('');
  const [wallet, setWallet] = useState(false);
  const chosen = options[selected] || options[0];

  const steps = config.steps || [
    L(locale, 'Choose', '選擇', '选择'),
    L(locale, 'Details', '詳情', '详情'),
    L(locale, 'Confirm', '確認', '确认'),
  ];

  return (
    <Shell
      title={item.title}
      typeLabel={tag}
      accent={accent}
      steps={steps}
      currentStep={step}>
      {step === 0 ? (
        <Box>
          <Heading as="h5" sx={styles.h5}>{config.chooseTitle}</Heading>
          <Box sx={styles.optionList}>
            {options.map((option, index) => (
              <Box
                key={`${option.name}-${index}`}
                role="button"
                tabIndex={0}
                sx={selected === index ? styles.optionActive : styles.option}
                onClick={() => setSelected(index)}
                onKeyDown={(e) => { if (e.key === 'Enter') setSelected(index); }}>
                <Text sx={styles.optionIcon}>{config.icon || TAG_ICONS[tag]}</Text>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Text sx={styles.optionName}>{option.name}</Text>
                  {option.meta ? <Text sx={styles.optionMeta}>{option.meta}</Text> : null}
                </Box>
                {option.price ? <Text sx={styles.optionPrice}>{option.price}</Text> : null}
              </Box>
            ))}
          </Box>
          <button type="button" sx={styles.primaryBtn} onClick={() => setStep(1)}>
            {config.continueLabel || L(locale, 'Continue', '繼續', '继续')} →
          </button>
        </Box>
      ) : null}

      {step === 1 ? (
        <Box>
          <Text sx={styles.selectedLabel}>{config.selectedLabel || L(locale, 'Selected', '已選', '已选')}: {chosen.name}</Text>
          {config.mode === 'booking' || config.mode === 'ticket' ? (
            <Box>
              <Text sx={styles.label}>{L(locale, 'Date', '日期', '日期')}</Text>
              <Box sx={styles.chipRow}>
                {config.dates.map((d, index) => (
                  <button key={d} type="button" sx={detail === index ? styles.chipActive : styles.chip} onClick={() => setDetail(index)}>
                    {d}
                  </button>
                ))}
              </Box>
              {config.mode === 'ticket' ? (
                <Box>
                  <Text sx={styles.label}>{L(locale, 'Quantity', '數量', '数量')}</Text>
                  <Box sx={styles.counterRow}>
                    <button type="button" sx={styles.counterBtn} onClick={() => setMulti(Math.max(1, multi - 1))}>−</button>
                    <Text sx={styles.counterValue}>{multi}</Text>
                    <button type="button" sx={styles.counterBtn} onClick={() => setMulti(multi + 1)}>+</button>
                  </Box>
                </Box>
              ) : null}
            </Box>
          ) : null}
          {config.mode === 'visitor' ? (
            <Box>
              <Text sx={styles.label}>{L(locale, 'Visitor name', '訪客姓名', '访客姓名')}</Text>
              <Box as="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={L(locale, 'e.g. Chan Tai Man', '例如：陳大文', '例如：陈大文')} sx={styles.input} />
              <Text sx={styles.label}>{L(locale, 'Visit purpose', '到訪目的', '到访目的')}</Text>
              <Box sx={styles.chipRow}>
                {config.dates.map((d, index) => (
                  <button key={d} type="button" sx={detail === index ? styles.chipActive : styles.chip} onClick={() => setDetail(index)}>
                    {d}
                  </button>
                ))}
              </Box>
            </Box>
          ) : null}
          {config.mode === 'blockchain' ? (
            <Box>
              <Box sx={styles.infoCard}>
                <Text sx={styles.infoTitle}>{L(locale, 'Wallet connection', '錢包連接', '钱包连接')}</Text>
                <Text sx={styles.infoText}>{wallet ? L(locale, 'Wallet connected · ready to sign', '錢包已連接 · 可簽署', '钱包已连接 · 可签名') : L(locale, 'Connect a wallet to continue', '連接錢包以繼續', '连接钱包以继续')}</Text>
              </Box>
              {!wallet ? (
                <button type="button" sx={styles.secondaryBtn} onClick={() => setWallet(true)}>
                  {L(locale, 'Connect wallet', '連接錢包', '连接钱包')}
                </button>
              ) : null}
            </Box>
          ) : null}
          {config.mode === 'payment' ? (
            <Box>
              <Text sx={styles.label}>{L(locale, 'Amount (HKD)', '金額（HKD）', '金额（HKD）')}</Text>
              <Box as="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="1,280" sx={styles.input} />
              <Box sx={styles.infoCard}>
                <Text sx={styles.infoText}>{L(locale, 'Demo payment flow — no real charge.', '示範付款流程——不會實際扣款。', '演示支付流程——不会实际扣款。')}</Text>
              </Box>
            </Box>
          ) : null}
          {config.mode === 'plan' ? (
            <Box sx={styles.infoCard}>
              <Text sx={styles.infoTitle}>{chosen.meta || L(locale, 'Membership plan selected', '已選會籍計劃', '已选会籍计划')}</Text>
              <Text sx={styles.infoText}>{L(locale, 'Review your selection and confirm to continue.', '檢視選擇並確認繼續。', '查看选择并确认继续。')}</Text>
            </Box>
          ) : null}
          <Box sx={styles.actions}>
            <button type="button" sx={styles.backBtn} onClick={() => setStep(0)}>← {L(locale, 'Back', '返回', '返回')}</button>
            <button type="button" sx={styles.primaryBtn} onClick={() => setStep(2)}>
              {config.confirmLabel || L(locale, 'Confirm', '確認', '确认')} →
            </button>
          </Box>
        </Box>
      ) : null}

      {step === 2 ? (
        <Box sx={styles.successCard}>
          <Text sx={styles.successIcon}>✓</Text>
          <Heading as="h5" sx={styles.h5}>{config.successTitle}</Heading>
          <Text as="p" sx={styles.muted}>{config.successText || L(locale, 'Request submitted successfully.', '請求已成功提交。', '请求已成功提交。')}</Text>
          <Box sx={styles.summary}>
            <Text sx={styles.summaryTitle}>{chosen.name}</Text>
            {chosen.meta ? <Text sx={styles.summaryMeta}>{chosen.meta}</Text> : null}
            {config.mode === 'booking' || config.mode === 'ticket' || config.mode === 'visitor' ? (
              <Text sx={styles.summaryMeta}>{config.dates[detail]} {config.mode === 'ticket' ? `· x${multi}` : ''}</Text>
            ) : null}
            {config.mode === 'visitor' && name ? <Text sx={styles.summaryMeta}>{name}</Text> : null}
            <Text sx={styles.reference}>{L(locale, 'Reference', '編號', '编号')}: {config.refPrefix || 'W2'}-{String(1000 + selected * 37 + detail * 11).slice(0, 4)}</Text>
          </Box>
          <button type="button" sx={styles.primaryBtn} onClick={() => { setStep(0); setSelected(0); setDetail(0); setMulti(1); setName(''); setWallet(false); }}>
            {L(locale, 'Start again', '重新開始', '重新开始')}
          </button>
        </Box>
      ) : null}
    </Shell>
  );
}

function CartFlow({ item, locale, data, tag, accent, options, config }) {
  const items = options && options.length ? options : [{ name: item.title, price: '0' }];
  const [counts, setCounts] = useState(items.map(() => 0));
  const [step, setStep] = useState(0);
  const total = counts.reduce((sum, count, i) => sum + count * (Number(String(items[i].price || '0').replace(/[^0-9.]/g, '')) || 0), 0);
  const count = counts.reduce((sum, value) => sum + value, 0);

  const change = (index, delta) => {
    setCounts((current) => current.map((value, i) => (i === index ? Math.max(0, value + delta) : value)));
  };

  return (
    <Shell
      title={item.title}
      typeLabel={tag}
      accent={accent}
      steps={[L(locale, 'Choose items', '選擇項目', '选择项目'), L(locale, 'Review', '檢視', '查看'), L(locale, 'Confirmed', '已確認', '已确认')]}
      currentStep={step}>
      {step === 0 ? (
        <Box>
          <Heading as="h5" sx={styles.h5}>{config.chooseTitle}</Heading>
          <Box sx={styles.optionList}>
            {items.map((option, index) => (
              <Box key={`${option.name}-${index}`} sx={styles.optionStatic}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Text sx={styles.optionName}>{option.name}</Text>
                  {option.meta ? <Text sx={styles.optionMeta}>{option.meta}</Text> : null}
                </Box>
                {option.price ? <Text sx={styles.optionPrice}>{option.price}</Text> : null}
                <Box sx={styles.counterRow}>
                  <button type="button" sx={styles.counterBtn} onClick={() => change(index, -1)}>−</button>
                  <Text sx={styles.counterValue}>{counts[index]}</Text>
                  <button type="button" sx={styles.counterBtn} onClick={() => change(index, 1)}>+</button>
                </Box>
              </Box>
            ))}
          </Box>
          {count > 0 ? (
            <Text sx={styles.selectedLabel}>
              {count} {L(locale, 'item(s) selected', '項已選', '项已选')}
            </Text>
          ) : null}
          <button type="button" sx={count === 0 ? styles.primaryBtnDisabled : styles.primaryBtn} disabled={count === 0} onClick={() => setStep(1)}>
            {config.continueLabel || L(locale, 'Review order', '檢視訂單', '查看订单')} →
          </button>
        </Box>
      ) : null}

      {step === 1 ? (
        <Box>
          <Heading as="h5" sx={styles.h5}>{L(locale, 'Order summary', '訂單摘要', '订单摘要')}</Heading>
          <Box sx={styles.summary}>
            {items.map((option, index) =>
              counts[index] > 0 ? (
                <Text key={option.name} sx={styles.summaryLine}>
                  {option.name} × {counts[index]} — {option.price}
                </Text>
              ) : null
            )}
            <Text sx={styles.summaryTitle}>
              {L(locale, 'Estimated total', '預計總額', '预计总额')}: HK${total}
            </Text>
          </Box>
          <Box sx={styles.actions}>
            <button type="button" sx={styles.backBtn} onClick={() => setStep(0)}>← {L(locale, 'Back', '返回', '返回')}</button>
            <button type="button" sx={styles.primaryBtn} onClick={() => setStep(2)}>
              {config.confirmLabel || L(locale, 'Confirm order', '確認訂單', '确认订单')} →
            </button>
          </Box>
        </Box>
      ) : null}

      {step === 2 ? (
        <Box sx={styles.successCard}>
          <Text sx={styles.successIcon}>✓</Text>
          <Heading as="h5" sx={styles.h5}>{config.successTitle}</Heading>
          <Text as="p" sx={styles.muted}>{config.successText}</Text>
          <Box sx={styles.summary}>
            <Text sx={styles.summaryTitle}>
              {count} {L(locale, 'item(s)', '項', '项')} · HK${total}
            </Text>
            <Text sx={styles.reference}>{L(locale, 'Order', '訂單', '订单')}: {config.refPrefix || 'W2'}-{String(1000 + total).slice(0, 4)}</Text>
          </Box>
          <button type="button" sx={styles.primaryBtn} onClick={() => { setStep(0); setCounts(items.map(() => 0)); }}>
            {L(locale, 'Start again', '重新開始', '重新开始')}
          </button>
        </Box>
      ) : null}
    </Shell>
  );
}

function ActionFlow({ item, locale, data, tag, accent, mode, config }) {
  const rows = config.rows && config.rows.length ? config.rows : [{ name: item.title, meta: '' }];
  const [done, setDone] = useState(rows.map(() => false));
  const [active, setActive] = useState(0);
  const countDone = done.filter(Boolean).length;

  const toggle = (index) => setDone((current) => current.map((value, i) => (i === index ? !value : value)));

  return (
    <Shell title={item.title} typeLabel={tag} accent={accent}>
      <Text sx={styles.selectedLabel}>
        {config.currentLabel}: {countDone}/{rows.length} {config.doneLabel}
      </Text>
      <Box sx={styles.optionList}>
        {rows.map((row, index) => (
          <Box key={`${row.name}-${index}`} sx={done[index] ? styles.optionDone : styles.optionStatic}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Text sx={styles.optionName}>{row.name}</Text>
              {row.meta ? <Text sx={styles.optionMeta}>{row.meta}</Text> : null}
              {mode === 'logistics' ? (
                <Text sx={styles.badge}>{done[index] ? L(locale, 'Next stage confirmed', '已確認下一階段', '已确认下一阶段') : row.status || L(locale, 'In progress', '進行中', '进行中')}</Text>
              ) : null}
            </Box>
            <button type="button" sx={done[index] ? styles.doneBtn : styles.actionBtn} onClick={() => { toggle(index); setActive(index); }}>
              {done[index] ? `✓ ${config.doneAction}` : config.action}
            </button>
          </Box>
        ))}
      </Box>
      {countDone > 0 ? (
        <Box sx={styles.successBanner}>
          <Text sx={styles.successBannerIcon}>✓</Text>
          <Text sx={styles.successBannerText}>
            {config.successText} ({countDone}/{rows.length})
          </Text>
        </Box>
      ) : null}
      <Text as="p" sx={styles.hintText}>{config.hint}</Text>
    </Shell>
  );
}

function DashboardFlow({ item, locale, data, tag, accent, mode, config }) {
  const [tab, setTab] = useState(0);
  const [metric, setMetric] = useState('revenue');
  const products = config.products || [];
  const features = config.features || [];
  const max = Math.max(1, ...products.map((p) => Number(String(metric === 'revenue' ? p.revenue : p.units).replace(/[^0-9.]/g, '')) || 0));

  return (
    <Shell title={item.title} typeLabel={tag} accent={accent}>
      {mode === 'data' ? (
        <Box>
          <Box sx={styles.metricRow}>
            <button type="button" sx={metric === 'revenue' ? styles.tabActive : styles.tabBtn} onClick={() => setMetric('revenue')}>{L(locale, 'Revenue', '收入', '收入')}</button>
            <button type="button" sx={metric === 'units' ? styles.tabActive : styles.tabBtn} onClick={() => setMetric('units')}>{L(locale, 'Units', '數量', '数量')}</button>
          </Box>
          {products.map((product) => {
            const value = Number(String(metric === 'revenue' ? product.revenue : product.units).replace(/[^0-9.]/g, '')) || 0;
            return (
              <Box key={product.name} sx={styles.barRow}>
                <Text sx={styles.barLabel}>{product.name}</Text>
                <Box sx={styles.barTrack}>
                  <Box sx={{ ...styles.barFill, width: `${Math.max(6, (value / max) * 100)}%`, backgroundColor: accent }} />
                </Box>
                <Text sx={styles.barValue}>{metric === 'revenue' ? product.revenue : product.units}</Text>
              </Box>
            );
          })}
          <Text as="p" sx={styles.hintText}>{config.hint}</Text>
        </Box>
      ) : null}

      {mode === 'web' ? (
        <Box>
          <Box sx={styles.tabRow}>
            {features.map((feature, index) => (
              <button key={feature.name} type="button" sx={tab === index ? styles.tabActive : styles.tabBtn} onClick={() => setTab(index)}>
                {feature.name}
              </button>
            ))}
          </Box>
          {features[tab] ? (
            <Box sx={styles.infoCard}>
              <Text sx={styles.infoTitle}>{features[tab].name}</Text>
              <Text sx={styles.infoText}>{features[tab].text || config.hint}</Text>
            </Box>
          ) : null}
          <Box sx={styles.browserMock}>
            <Box sx={styles.browserBar}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ff6b6b', display: 'inline-block' }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ffd166', display: 'inline-block', marginLeft: 6 }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#6bcb77', display: 'inline-block', marginLeft: 6 }} />
              <Text sx={styles.browserUrl}>{item.title}</Text>
            </Box>
            <Box sx={styles.browserBody}>
              <Text sx={styles.browserHeading}>{features[tab] ? features[tab].name : item.title}</Text>
              <Text sx={styles.browserText}>{features[tab] ? features[tab].text : config.hint}</Text>
            </Box>
          </Box>
        </Box>
      ) : null}

      {mode === 'mobile' ? (
        <Box sx={styles.mobileWrap}>
          <Box sx={styles.phoneMock}>
            <Text sx={styles.phoneTime}>9:41</Text>
            <Text sx={styles.phoneTitle}>{item.title}</Text>
            <Box sx={styles.phoneTabs}>
              {config.tabs.map((label, index) => (
                <button key={label} type="button" sx={tab === index ? styles.phoneTabActive : styles.phoneTab} onClick={() => setTab(index)}>
                  {label}
                </button>
              ))}
            </Box>
            <Box sx={styles.phoneBody}>
              {(config.mobileItems[tab] || []).map((entry, index) => (
                <Box key={`${entry.name}-${index}`} sx={styles.phoneCard}>
                  <Text sx={styles.phoneCardTitle}>{entry.name}</Text>
                  <Text sx={styles.phoneCardMeta}>{entry.meta}</Text>
                </Box>
              ))}
            </Box>
            <Text sx={styles.phoneHint}>{config.hint}</Text>
          </Box>
        </Box>
      ) : null}
    </Shell>
  );
}

const CONFIG = {
  Booking: (locale, data) => ({
    mode: 'booking',
    options: (data.services || []).map((name) => ({ name })),
    chooseTitle: L(locale, 'Choose a service', '選擇服務', '选择服务'),
    selectedLabel: L(locale, 'Selected service', '已選服務', '已选服务'),
    confirmLabel: L(locale, 'Confirm booking', '確認預約', '确认预约'),
    successTitle: L(locale, 'Booking confirmed', '預約已確認', '预约已确认'),
    successText: L(locale, 'A confirmation has been sent for your booking.', '已發送預約確認。', '已发送预约确认。'),
    dates: [L(locale, 'Sat 14', '週六 14', '周六 14'), L(locale, 'Sun 15', '週日 15', '周日 15'), L(locale, 'Mon 16', '週一 16', '周一 16')],
    refPrefix: 'BK',
  }),
  Membership: (locale, data) => ({
    mode: 'plan',
    options: (data.plans || []).map((plan) => ({ name: plan.name, meta: plan.perks ? plan.perks.join(' · ') : '', price: plan.price })),
    chooseTitle: L(locale, 'Choose a membership plan', '選擇會員計劃', '选择会员计划'),
    confirmLabel: L(locale, 'Confirm membership', '確認會籍', '确认会籍'),
    successTitle: L(locale, 'Membership activated', '會籍已啟用', '会籍已启用'),
    successText: L(locale, 'Your membership is ready to use.', '你的會籍已可使用。', '你的会籍已可使用。'),
    refPrefix: 'MB',
  }),
  Ticketing: (locale, data) => ({
    mode: 'ticket',
    options: (data.events || []).map((event) => ({ name: event.name, meta: event.date, price: event.price })),
    chooseTitle: L(locale, 'Choose an event', '選擇活動', '选择活动'),
    confirmLabel: L(locale, 'Get tickets', '取得門票', '获取门票'),
    successTitle: L(locale, 'Ticket confirmed', '門票已確認', '门票已确认'),
    successText: L(locale, 'Your e-ticket is ready — show the QR code at the door.', '電子門票已準備好——入場時出示 QR 碼。', '电子门票已准备好——入场时出示二维码。'),
    dates: [L(locale, 'Fri 20', '週五 20', '周五 20'), L(locale, 'Sat 21', '週六 21', '周六 21'), L(locale, 'Sun 22', '週日 22', '周日 22')],
    refPrefix: 'TK',
  }),
  'Visitor Management': (locale, data) => ({
    mode: 'visitor',
    options: (data.purposes || []).map((name) => ({ name })),
    chooseTitle: L(locale, 'Select visit purpose', '選擇到訪目的', '选择到访目的'),
    confirmLabel: L(locale, 'Register visitor', '登記訪客', '登记访客'),
    successTitle: L(locale, 'Visitor pass issued', '訪客證已發出', '访客证已发出'),
    successText: L(locale, 'Visitor registered and notified to reception.', '訪客已登記並通知接待處。', '访客已登记并通知接待处。'),
    dates: (data.purposes || []).map((p) => p),
    refPrefix: 'VP',
  }),
  Payment: (locale) => ({
    mode: 'payment',
    options: [
      { name: L(locale, 'Pay deposit', '支付訂金', '支付订金') },
      { name: L(locale, 'Pay balance', '支付尾款', '支付尾款') },
      { name: L(locale, 'Full payment', '全額付款', '全额付款') },
    ],
    chooseTitle: L(locale, 'Select payment type', '選擇付款類型', '选择支付类型'),
    confirmLabel: L(locale, 'Confirm payment', '確認付款', '确认支付'),
    successTitle: L(locale, 'Payment recorded', '付款已記錄', '支付已记录'),
    successText: L(locale, 'Payment confirmation and receipt are ready.', '付款確認與收據已準備好。', '支付确认与收据已准备好。'),
    refPrefix: 'PAY',
  }),
  Blockchain: (locale) => ({
    mode: 'blockchain',
    options: [
      { name: L(locale, 'Connect wallet', '連接錢包', '连接钱包') },
      { name: L(locale, 'Sign transaction', '簽署交易', '签署交易') },
      { name: L(locale, 'Confirm on-chain', '鏈上確認', '链上确认') },
    ],
    chooseTitle: L(locale, 'Start a transaction', '開始交易', '开始交易'),
    confirmLabel: L(locale, 'Sign & submit', '簽署並提交', '签署并提交'),
    successTitle: L(locale, 'Transaction confirmed', '交易已確認', '交易已确认'),
    successText: L(locale, 'The transaction has been recorded on-chain.', '交易已記錄於鏈上。', '交易已记录于链上。'),
    refPrefix: 'TX',
  }),
  eCommerce: (locale, data) => ({
    chooseTitle: L(locale, 'Add products to your bag', '將產品加入購物袋', '将产品加入购物袋'),
    continueLabel: L(locale, 'Review bag', '檢視購物袋', '查看购物袋'),
    confirmLabel: L(locale, 'Checkout', '結帳', '结账'),
    successTitle: L(locale, 'Order placed', '訂單已提交', '订单已提交'),
    successText: L(locale, 'Your order is confirmed and a receipt has been sent.', '訂單已確認，收據已發送。', '订单已确认，收据已发送。'),
    refPrefix: 'EC',
  }),
  'Order Placement': (locale) => ({
    chooseTitle: L(locale, 'Build your order', '建立你的訂單', '建立你的订单'),
    continueLabel: L(locale, 'Review order', '檢視訂單', '查看订单'),
    confirmLabel: L(locale, 'Place order', '提交訂單', '提交订单'),
    successTitle: L(locale, 'Order confirmed', '訂單已確認', '订单已确认'),
    successText: L(locale, 'The kitchen / fulfilment team has received your order.', '廚房／出貨團隊已收到你的訂單。', '厨房／出货团队已收到你的订单。'),
    refPrefix: 'OD',
  }),
  Attendance: (locale) => ({
    action: L(locale, 'Check in', '簽到', '签到'),
    doneAction: L(locale, 'Checked in', '已簽到', '已签到'),
    currentLabel: L(locale, 'Checked in', '已簽到', '已签到'),
    doneLabel: L(locale, 'attended', '已出席', '已出席'),
    successText: L(locale, 'Attendance saved', '出席紀錄已儲存', '出席记录已保存'),
    hint: L(locale, 'Tap Check in for each session to mark attendance.', '點按簽到標記每節出席。', '点击签到标记每节出席。'),
  }),
  Inventory: (locale) => ({
    action: L(locale, 'Reorder', '補貨', '补货'),
    doneAction: L(locale, 'Reorder placed', '已下補貨單', '已下补货单'),
    currentLabel: L(locale, 'Reorders placed', '已下補貨單', '已下补货单'),
    doneLabel: L(locale, 'items', '項', '项'),
    successText: L(locale, 'Reorder request created', '補貨請求已建立', '补货请求已建立'),
    hint: L(locale, 'Tap Reorder to raise a restock request for each item.', '點按補貨為每項貨品建立補貨請求。', '点击补货为每项货品建立补货请求。'),
  }),
  Logistics: (locale) => ({
    action: L(locale, 'Advance', '推進', '推进'),
    doneAction: L(locale, 'Advanced', '已推進', '已推进'),
    currentLabel: L(locale, 'Shipments updated', '已更新貨件', '已更新货件'),
    doneLabel: L(locale, 'shipments', '貨件', '货件'),
    successText: L(locale, 'Shipment stage updated', '貨件階段已更新', '货件阶段已更新'),
    hint: L(locale, 'Tap Advance to move a shipment to the next stage.', '點按推進將貨件移至下一階段。', '点击推进将货件移至下一阶段。'),
  }),
  'Cloud System': (locale) => ({
    action: L(locale, 'Run check', '檢查', '检查'),
    doneAction: L(locale, 'Operational', '運作正常', '运行正常'),
    currentLabel: L(locale, 'Services healthy', '服務健康', '服务健康'),
    doneLabel: L(locale, 'services', '項服務', '项服务'),
    successText: L(locale, 'Health check completed', '健康檢查完成', '健康检查完成'),
    hint: L(locale, 'Run a health check on each service to confirm it is operational.', '對每項服務執行健康檢查以確認運作正常。', '对每项服务执行健康检查以确认运行正常。'),
  }),
  Loyalty: (locale) => ({
    action: L(locale, 'Redeem', '兌換', '兑换'),
    doneAction: L(locale, 'Redeemed', '已兌換', '已兑换'),
    currentLabel: L(locale, 'Rewards redeemed', '已兌換獎賞', '已兑换奖励'),
    doneLabel: L(locale, 'rewards', '項獎賞', '项奖励'),
    successText: L(locale, 'Reward redeemed', '獎賞已兌換', '奖励已兑换'),
    hint: L(locale, 'Tap Redeem to use your points on a reward.', '點按兌換使用積分換取獎賞。', '点击兑换使用积分换取奖励。'),
  }),
};

export default function CaseFlowPreview({ item, locale = 'en', tagNames = {}, demoCopy }) {
  const tags = item.tags || [];
  const tag = tags[0] || 'Web/Website';
  const accent = ACCENTS[tag] || '#0E7490';
  const data = localData(demoCopy, tag, locale);
  const primaryLabel = tagNames[tag] || tag;

  if (tag === 'Booking' || tag === 'Membership' || tag === 'Ticketing' || tag === 'Visitor Management' || tag === 'Payment' || tag === 'Blockchain') {
    const config = CONFIG[tag](locale, data);
    if (tag === 'Ticketing') {
      return <SelectFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} tagNames={tagNames} config={config} />;
    }
    if (tag === 'Membership') {
      return <SelectFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} tagNames={tagNames} config={config} />;
    }
    if (tag === 'Visitor Management') {
      return <SelectFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} tagNames={tagNames} config={config} />;
    }
    if (tag === 'Payment' || tag === 'Blockchain') {
      return <SelectFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} tagNames={tagNames} config={config} />;
    }
    return <SelectFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} tagNames={tagNames} config={config} />;
  }

  if (tag === 'eCommerce' || tag === 'Order Placement') {
    const isShop = tag === 'eCommerce';
    const options = isShop
      ? (data.products || []).map((p) => ({ name: p.name, price: p.price }))
      : (data.items || []).map((p) => ({ name: p.name, price: p.price }));
    return (
      <CartFlow
        item={item}
        locale={locale}
        data={data}
        tag={primaryLabel}
        accent={accent}
        options={options}
        config={CONFIG[tag](locale)}
      />
    );
  }

  if (tag === 'Attendance' || tag === 'Inventory' || tag === 'Logistics' || tag === 'Cloud System' || tag === 'Loyalty') {
    const config = CONFIG[tag](locale);
    let rows = [];
    if (tag === 'Attendance') rows = (data.sessions || []).map((s) => ({ name: s.name, meta: `${s.checked}/${s.expected} ${L(locale, 'present', '出席', '出席')}` }));
    if (tag === 'Inventory') rows = (data.items || []).map((s) => ({ name: s.name, meta: `${L(locale, 'On hand', '現有', '现有')}: ${s.onHand} · ${L(locale, 'Reorder at', '補貨點', '补货点')}: ${s.reorder}` }));
    if (tag === 'Logistics') rows = (data.shipments || []).map((s) => ({ name: `${s.id} → ${s.dest}`, meta: `${s.driver} · ETA ${s.eta}`, status: s.step }));
    if (tag === 'Cloud System') rows = (data.serviceList || []).map((s) => ({ name: s.name, meta: `${L(locale, 'Status', '狀態', '状态')}: ${s.status}` }));
    if (tag === 'Loyalty') rows = (data.rewards || []).map((s) => ({ name: s.name, meta: `${s.points} ${L(locale, 'points', '積分', '积分')}` }));
    let mode = 'list';
    if (tag === 'Logistics') mode = 'logistics';
    return <ActionFlow item={item} locale={locale} data={data} tag={primaryLabel} accent={accent} mode={mode} config={{ ...config, rows }} />;
  }

  if (tag === 'Data & Analytics') {
    const products = (data.topProductsList || []).map((p) => ({ name: p.p, units: String(p.s), revenue: String(p.r) }));
    return (
      <DashboardFlow
        item={item}
        locale={locale}
        data={data}
        tag={primaryLabel}
        accent={accent}
        mode="data"
        config={{
          products,
          hint: L(locale, 'Toggle revenue or units to compare product performance.', '切換收入或數量以比較產品表現。', '切换收入或数量以比较产品表现。'),
        }}
      />
    );
  }

  if (tag === 'Web/Website') {
    const features = (data.features || []).map((f) => ({ name: f.title, text: f.text }));
    return (
      <DashboardFlow
        item={item}
        locale={locale}
        data={data}
        tag={primaryLabel}
        accent={accent}
        mode="web"
        config={{
          features,
          hint: L(locale, 'Select a feature to preview the website section.', '選擇功能以預覽網站區塊。', '选择功能以预览网站区块。'),
        }}
      />
    );
  }

  if (tag === 'Mobile App') {
    const tabs = [
      L(locale, 'Home', '首頁', '首页'),
      L(locale, 'Bookings', '預約', '预约'),
      L(locale, 'Profile', '我的', '我的'),
    ];
    const upcoming = (data.upcomingList || []).map((entry) => ({ name: entry.name || item.title, meta: entry.date || entry.status || '' }));
    const bookings = (data.bookingsList || upcoming).map((entry) => ({ name: entry.name || item.title, meta: entry.date || entry.status || '' }));
    const profile = [{ name: item.title, meta: L(locale, 'Account · notifications · settings', '帳戶 · 通知 · 設定', '账户 · 通知 · 设置') }];
    return (
      <DashboardFlow
        item={item}
        locale={locale}
        data={data}
        tag={primaryLabel}
        accent={accent}
        mode="mobile"
        config={{
          tabs,
          mobileItems: [upcoming.length ? upcoming : [{ name: item.title, meta: L(locale, 'Upcoming activity', '即將舉行的活動', '即将举行的活动') }], bookings, profile],
          hint: L(locale, 'Switch tabs to explore the mobile app flow.', '切換分頁探索流動應用流程。', '切换标签探索移动应用流程。'),
        }}
      />
    );
  }

  // Fallback: select & confirm using case title
  return (
    <SelectFlow
      item={item}
      locale={locale}
      data={data}
      tag={primaryLabel}
      accent={accent}
      tagNames={tagNames}
      config={{
        mode: 'plan',
        options: [{ name: item.title }],
        chooseTitle: L(locale, 'Preview this case', '預覽這個案例', '预览这个案例'),
        confirmLabel: L(locale, 'Confirm', '確認', '确认'),
        successTitle: L(locale, 'Submitted', '已提交', '已提交'),
        successText: L(locale, 'A representative interaction for this case type.', '此案例類型的代表性互動。', '此案例类型的代表性互动。'),
      }}
    />
  );
}

const styles = {
  wrap: { backgroundColor: '#f7fafc', borderRadius: 14, overflow: 'hidden', border: '1px solid', borderColor: 'border_color', fontFamily: 'Ubuntu, sans-serif', color: 'heading' },
  topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, px: [3, null, 4], py: 3, color: '#fff' },
  eyebrow: { display: 'block', fontSize: 0, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'cyan', mb: 1 },
  shellTitle: { fontSize: [2, null, 3], fontWeight: 700, color: '#fff', m: 0 },
  shellIcon: { fontSize: '28px' },
  steps: { display: 'flex', flexWrap: 'wrap', gap: 2, px: [3, null, 4], py: 2, backgroundColor: '#fff', borderBottom: '1px solid', borderColor: 'border_color' },
  step: { display: 'flex', alignItems: 'center', gap: 2, fontSize: 0, fontWeight: 600, color: 'muted', px: 2, py: '4px' },
  stepActive: { display: 'flex', alignItems: 'center', gap: 2, fontSize: 0, fontWeight: 700, color: 'heading', px: 2, py: '4px', borderRadius: 12, backgroundColor: 'background_secondary' },
  stepDot: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', backgroundColor: 'teal', color: '#fff', fontSize: 0, fontWeight: 700 },
  content: { p: [3, null, 4] },
  h5: { fontSize: [1, null, 2], fontWeight: 700, color: 'heading', mb: 3, m: 0 },
  optionList: { display: 'flex', flexDirection: 'column', gap: 2, mb: 3 },
  option: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: '1px solid', borderColor: 'border_color', borderRadius: 12, cursor: 'pointer', '&:hover': { borderColor: 'teal' } },
  optionActive: { display: 'flex', alignItems: 'center', gap: 3, p: 3, backgroundColor: '#fff', border: '2px solid', borderColor: 'teal', borderRadius: 12, cursor: 'pointer' },
  optionStatic: { display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', p: 3, backgroundColor: '#fff', border: '1px solid', borderColor: 'border_color', borderRadius: 12 },
  optionDone: { display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', p: 3, backgroundColor: '#f0fbf5', border: '1px solid #9ad0a8', borderRadius: 12 },
  optionIcon: { fontSize: '20px' },
  optionName: { display: 'block', fontWeight: 700, fontSize: 1, color: 'heading' },
  optionMeta: { display: 'block', fontSize: 0, color: 'text', mt: 1, lineHeight: 1.5 },
  optionPrice: { fontWeight: 700, color: 'teal', fontSize: 1, whiteSpace: 'nowrap' },
  selectedLabel: { display: 'block', fontSize: 0, fontWeight: 700, color: 'teal', mb: 3 },
  label: { display: 'block', fontSize: 0, fontWeight: 700, color: 'heading', mb: 2, mt: 3 },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 },
  chip: { px: 3, py: 2, borderRadius: 18, border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff', color: 'heading', fontSize: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  chipActive: { px: 3, py: 2, borderRadius: 18, border: '1px solid', borderColor: 'teal', backgroundColor: 'teal', color: '#fff', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  counterRow: { display: 'flex', alignItems: 'center', gap: 2 },
  counterBtn: { width: 32, height: 32, borderRadius: '50%', border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff', color: 'heading', fontSize: 2, cursor: 'pointer' },
  counterValue: { fontWeight: 700, minWidth: 22, textAlign: 'center' },
  input: { width: '100%', p: 2, borderRadius: 10, border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff', color: 'heading', fontSize: 1, fontFamily: 'Ubuntu, sans-serif' },
  infoCard: { p: 3, borderRadius: 12, backgroundColor: '#fff', border: '1px solid', borderColor: 'border_color', mb: 3 },
  infoTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: 'heading', mb: 1 },
  infoText: { display: 'block', fontSize: 1, lineHeight: 1.6, color: 'text' },
  primaryBtn: { border: 'none', backgroundColor: 'teal', color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { backgroundColor: 'secondary' } },
  primaryBtnDisabled: { border: 'none', backgroundColor: '#9fb4b4', color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'not-allowed', fontFamily: 'Ubuntu, sans-serif' },
  secondaryBtn: { border: '1px solid', borderColor: 'teal', backgroundColor: '#fff', color: 'teal', borderRadius: 20, px: 4, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', mb: 3 },
  backBtn: { border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff', color: 'text', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  actions: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mt: 3 },
  successCard: { textAlign: 'center', p: [3, null, 4], backgroundColor: '#fff', borderRadius: 14, border: '1px solid', borderColor: 'border_color' },
  successIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '50%', backgroundColor: '#e8f5ec', color: '#2f7d4f', fontSize: 2, fontWeight: 700, mb: 2 },
  successBanner: { display: 'flex', alignItems: 'center', gap: 2, p: 3, mt: 3, borderRadius: 12, backgroundColor: '#e8f5ec' },
  successBannerIcon: { color: '#2f7d4f', fontWeight: 700 },
  successBannerText: { color: '#2f7d4f', fontSize: 0, fontWeight: 700 },
  muted: { fontSize: 1, lineHeight: 1.6, color: 'text', mb: 3 },
  summary: { p: 3, borderRadius: 12, backgroundColor: '#f7fafc', border: '1px solid', borderColor: 'border_color', mb: 3, textAlign: 'left' },
  summaryTitle: { display: 'block', fontWeight: 700, fontSize: 1, color: 'heading', mb: 1 },
  summaryMeta: { display: 'block', fontSize: 0, color: 'text', lineHeight: 1.6 },
  summaryLine: { display: 'block', fontSize: 0, color: 'text', lineHeight: 1.7 },
  reference: { display: 'inline-block', mt: 2, fontSize: 0, fontWeight: 700, color: 'teal', backgroundColor: 'rgba(0,109,109,0.10)', borderRadius: 10, px: 2, py: '3px' },
  actionBtn: { border: '1px solid', borderColor: 'teal', backgroundColor: '#fff', color: 'teal', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', flexShrink: 0 },
  doneBtn: { border: '1px solid', borderColor: '#9ad0a8', backgroundColor: '#e8f5ec', color: '#2f7d4f', borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', flexShrink: 0 },
  badge: { display: 'inline-block', mt: 1, fontSize: 0, fontWeight: 700, color: 'teal', backgroundColor: 'rgba(0,109,109,0.10)', borderRadius: 8, px: 2, py: '2px' },
  hintText: { fontSize: 0, lineHeight: 1.6, color: 'text', mt: 3, mb: 0 },
  metricRow: { display: 'flex', gap: 2, mb: 3 },
  tabRow: { display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 },
  tabBtn: { px: 3, py: 2, borderRadius: 18, border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff', color: 'heading', fontSize: 0, fontWeight: 600, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  tabActive: { px: 3, py: 2, borderRadius: 18, border: '1px solid', borderColor: 'teal', backgroundColor: 'teal', color: '#fff', fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  barRow: { display: 'grid', gridTemplateColumns: ['90px', '1fr', '64px'], alignItems: 'center', gap: 2, mb: 2 },
  barLabel: { fontSize: 0, fontWeight: 600, color: 'heading', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  barTrack: { height: 14, borderRadius: 7, backgroundColor: '#e5ecf4', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 7 },
  barValue: { fontSize: 0, fontWeight: 700, color: 'heading', textAlign: 'right' },
  browserMock: { borderRadius: 12, overflow: 'hidden', border: '1px solid', borderColor: 'border_color', backgroundColor: '#fff' },
  browserBar: { display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 2, backgroundColor: '#eef2f7', borderBottom: '1px solid', borderColor: 'border_color' },
  browserUrl: { fontSize: 0, color: 'text', ml: 2 },
  browserBody: { p: 4, minHeight: 110 },
  browserHeading: { display: 'block', fontWeight: 700, fontSize: 1, color: 'heading', mb: 1 },
  browserText: { display: 'block', fontSize: 0, lineHeight: 1.6, color: 'text' },
  mobileWrap: { display: 'flex', justifyContent: 'center' },
  phoneMock: { width: '100%', maxWidth: 300, borderRadius: 22, border: '8px solid #0f2137', p: 2, backgroundColor: '#fff' },
  phoneTime: { fontSize: 0, fontWeight: 700, textAlign: 'center', color: 'heading', mb: 1 },
  phoneTitle: { display: 'block', fontSize: 0, fontWeight: 700, textAlign: 'center', color: 'teal', mb: 2 },
  phoneTabs: { display: 'flex', gap: 1, mb: 2 },
  phoneTab: { flex: 1, border: 'none', backgroundColor: '#eef2f7', borderRadius: 8, px: 1, py: 1, fontSize: 0, fontWeight: 600, color: 'text', cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  phoneTabActive: { flex: 1, border: 'none', backgroundColor: 'teal', borderRadius: 8, px: 1, py: 1, fontSize: 0, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif' },
  phoneBody: { minHeight: 140, p: 2, borderRadius: 10, backgroundColor: '#f7fafc' },
  phoneCard: { p: 2, mb: 2, borderRadius: 10, backgroundColor: '#fff', border: '1px solid', borderColor: 'border_color' },
  phoneCardTitle: { display: 'block', fontSize: 0, fontWeight: 700, color: 'heading' },
  phoneCardMeta: { display: 'block', fontSize: 0, color: 'text', mt: 1 },
  phoneHint: { display: 'block', fontSize: 0, color: 'text', textAlign: 'center', mt: 2 },
};
