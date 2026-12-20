/** @jsx jsx */
import { useState } from 'react';
import { jsx, Box, Text, Heading, Input } from 'theme-ui';

const C = {
  bg: '#f7f3ec',
  ink: '#1f1b16',
  muted: '#7a6f63',
  accent: '#8a5a3c',
  border: '#e3d9cc',
  card: '#fffdf9',
};

const L = (locale, en, zh, cn) => (locale === 'zh' ? zh : locale === 'zh-cn' ? cn : en);

const PRODUCTS = [
  { id: 'amber', name: { en: 'Amber Night', zh: '琥珀之夜', 'zh-cn': '琥珀之夜' }, notes: { en: 'Amber · Cedar · Musk', zh: '琥珀 · 雪松 · 麝香', 'zh-cn': '琥珀 · 雪松 · 麝香' }, price: 228, icon: '🕯️', color: '#d9b38c' },
  { id: 'linen', name: { en: 'Linen Calm', zh: '亞麻靜謐', 'zh-cn': '亚麻静谧' }, notes: { en: 'Linen · White Tea · Fig', zh: '亞麻 · 白茶 · 無花果', 'zh-cn': '亚麻 · 白茶 · 无花果' }, price: 248, icon: '🕯️', color: '#e7dfd2' },
  { id: 'rose', name: { en: 'Rosewood', zh: '玫瑰木', 'zh-cn': '玫瑰木' }, notes: { en: 'Rose · Sandalwood · Vetiver', zh: '玫瑰 · 檀香 · 岩蘭草', 'zh-cn': '玫瑰 · 檀香 · 岩兰草' }, price: 268, icon: '🕯️', color: '#d8a7a0' },
];

const txt = (value, locale) => value[locale] || value.en;

export default function CandleStorefrontPreview({ locale = 'en' }) {
  const [view, setView] = useState('shop'); // shop | product | cart | checkout | done
  const [product, setProduct] = useState(PRODUCTS[0]);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', address: '' });
  const [order, setOrder] = useState('');

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 40;

  const openProduct = (item) => {
    setProduct(item);
    setQty(1);
    setView('product');
  };

  const addToCart = () => {
    setCart((current) => {
      const existing = current.find((line) => line.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.id === product.id ? { ...line, qty: line.qty + qty } : line
        );
      }
      return [...current, { ...product, qty }];
    });
    setView('cart');
  };

  const changeQty = (id, delta) => {
    setCart((current) =>
      current
        .map((line) => (line.id === id ? { ...line, qty: Math.max(0, line.qty + delta) } : line))
        .filter((line) => line.qty > 0)
    );
  };

  const placeOrder = () => {
    setOrder(`SC-${Math.floor(1000 + Math.random() * 9000)}`);
    setCart([]);
    setView('done');
  };

  return (
    <Box sx={styles.wrap}>
      <Box sx={styles.topbar}>
        <Text sx={styles.brand} onClick={() => setView('shop')}>
          <span aria-hidden="true">◐</span> Candle Studio
        </Text>
        <Box sx={styles.nav}>
          <button type="button" sx={styles.navBtn} onClick={() => setView('shop')}>
            {L(locale, 'Shop', '商店', '商店')}
          </button>
          <button type="button" sx={styles.navBtn} onClick={() => setView('cart')}>
            {L(locale, 'Bag', '購物袋', '购物袋')} ({cartCount})
          </button>
        </Box>
      </Box>

      {view === 'shop' ? (
        <Box sx={styles.section}>
          <Text sx={styles.eyebrow}>{L(locale, 'Small-batch home fragrance · Hong Kong', '香港小批量家居香氛', '香港小批量家居香氛')}</Text>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Nap, heal, repeat.', '休息、療癒、重複。', '休息、疗愈、重复。')}</Heading>
          <Text as="p" sx={styles.muted}>{L(locale, 'Clean-burning soy candles poured in Hong Kong. Free delivery over HK$500.', '香港製作的大豆蠟燭，滿 HK$500 免運費。', '香港制作的大豆蜡烛，满 HK$500 免运费。')}</Text>
          <Box sx={styles.productGrid}>
            {PRODUCTS.map((item) => (
              <Box key={item.id} role="button" tabIndex={0} sx={styles.productCard} onClick={() => openProduct(item)} onKeyDown={(e) => { if (e.key === 'Enter') openProduct(item); }}>
                <Box sx={{ ...styles.productVisual, backgroundColor: item.color }}>
                  <Text sx={styles.productIcon}>{item.icon}</Text>
                </Box>
                <Text sx={styles.productName}>{txt(item.name, locale)}</Text>
                <Text sx={styles.productNotes}>{txt(item.notes, locale)}</Text>
                <Text sx={styles.price}>HK${item.price}</Text>
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      {view === 'product' ? (
        <Box sx={styles.section}>
          <Box sx={styles.productDetail}>
            <Box sx={{ ...styles.detailVisual, backgroundColor: product.color }}>
              <Text sx={styles.productIconLarge}>{product.icon}</Text>
            </Box>
            <Box sx={styles.detailInfo}>
              <Text sx={styles.eyebrow}>{L(locale, '200g soy candle', '200g 大豆蠟燭', '200g 大豆蜡烛')}</Text>
              <Heading as="h3" sx={styles.h3}>{txt(product.name, locale)}</Heading>
              <Text as="p" sx={styles.muted}>{txt(product.notes, locale)}</Text>
              <Text as="p" sx={styles.detailText}>
                {L(
                  locale,
                  'Hand-poured in Hong Kong with a natural cotton wick and a clean, even burn.',
                  '香港手工灌注，天然棉芯，燃燒均勻潔淨。',
                  '香港手工灌注，天然棉芯，燃烧均匀洁净。'
                )}
              </Text>
              <Text sx={styles.priceLarge}>HK${product.price}</Text>
              <Box sx={styles.qtyRow}>
                <button type="button" sx={styles.qtyBtn} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <Text sx={styles.qtyValue}>{qty}</Text>
                <button type="button" sx={styles.qtyBtn} onClick={() => setQty(qty + 1)}>+</button>
                <button type="button" sx={styles.primaryBtn} onClick={addToCart}>
                  {L(locale, 'Add to bag', '加入購物袋', '加入购物袋')}
                </button>
              </Box>
            </Box>
          </Box>
          <button type="button" sx={styles.linkBtn} onClick={() => setView('shop')}>
            ← {L(locale, 'Back to shop', '返回商店', '返回商店')}
          </button>
        </Box>
      ) : null}

      {view === 'cart' ? (
        <Box sx={styles.section}>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Your bag', '你的購物袋', '你的购物袋')}</Heading>
          {cart.length === 0 ? (
            <Box sx={styles.empty}>
              <Text as="p" sx={styles.muted}>{L(locale, 'Your bag is empty.', '購物袋是空的。', '购物袋是空的。')}</Text>
              <button type="button" sx={styles.primaryBtn} onClick={() => setView('shop')}>
                {L(locale, 'Browse candles', '瀏覽蠟燭', '浏览蜡烛')}
              </button>
            </Box>
          ) : (
            <Box>
              {cart.map((line) => (
                <Box key={line.id} sx={styles.cartRow}>
                  <Box sx={{ ...styles.cartThumb, backgroundColor: line.color }}>
                    <Text sx={styles.productIconSmall}>{line.icon}</Text>
                  </Box>
                  <Box sx={styles.cartInfo}>
                    <Text sx={styles.productName}>{txt(line.name, locale)}</Text>
                    <Text sx={styles.productNotes}>{txt(line.notes, locale)}</Text>
                  </Box>
                  <Box sx={styles.qtyRowSmall}>
                    <button type="button" sx={styles.qtyBtnSmall} onClick={() => changeQty(line.id, -1)}>−</button>
                    <Text sx={styles.qtyValue}>{line.qty}</Text>
                    <button type="button" sx={styles.qtyBtnSmall} onClick={() => changeQty(line.id, 1)}>+</button>
                  </Box>
                  <Text sx={styles.linePrice}>HK${line.price * line.qty}</Text>
                </Box>
              ))}
              <Box sx={styles.totals}>
                <Text sx={styles.totalLine}>
                  {L(locale, 'Subtotal', '小計', '小计')}: HK${subtotal}
                </Text>
                <Text sx={styles.totalLine}>
                  {L(locale, 'Shipping', '運費', '运费')}: {shipping === 0 ? L(locale, 'Free', '免費', '免费') : `HK$${shipping}`}
                </Text>
                <Text sx={styles.totalBig}>
                  {L(locale, 'Total', '總計', '总计')}: HK${subtotal + shipping}
                </Text>
              </Box>
              <Box sx={styles.actionsRow}>
                <button type="button" sx={styles.linkBtn} onClick={() => setView('shop')}>
                  ← {L(locale, 'Continue shopping', '繼續購物', '继续购物')}
                </button>
                <button type="button" sx={styles.primaryBtn} onClick={() => setView('checkout')}>
                  {L(locale, 'Checkout', '結帳', '结账')} →
                </button>
              </Box>
            </Box>
          )}
        </Box>
      ) : null}

      {view === 'checkout' ? (
        <Box sx={styles.section}>
          <Heading as="h3" sx={styles.h3}>{L(locale, 'Checkout', '結帳', '结账')}</Heading>
          <Box sx={styles.formGrid}>
            <Box>
              <Text sx={styles.label}>{L(locale, 'Full name', '姓名', '姓名')}</Text>
              <Input sx={styles.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Chan Tai Man" />
            </Box>
            <Box>
              <Text sx={styles.label}>{L(locale, 'Email', '電郵', '邮箱')}</Text>
              <Input sx={styles.input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </Box>
            <Box sx={{ gridColumn: ['1', null, '1 / -1'] }}>
              <Text sx={styles.label}>{L(locale, 'Delivery address', '送貨地址', '送货地址')}</Text>
              <Input sx={styles.input} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Hong Kong" />
            </Box>
          </Box>
          <Box sx={styles.totals}>
            <Text sx={styles.totalBig}>{L(locale, 'Total', '總計', '总计')}: HK${subtotal + shipping}</Text>
            <Text sx={styles.smallMuted}>
              {L(locale, 'Payment gateway ready — demo checkout only.', '付款閘道已預留——此為示範結帳。', '支付网关已预留——此为演示结账。')}
            </Text>
          </Box>
          <Box sx={styles.actionsRow}>
            <button type="button" sx={styles.linkBtn} onClick={() => setView('cart')}>
              ← {L(locale, 'Back to bag', '返回購物袋', '返回购物袋')}
            </button>
            <button type="button" sx={styles.primaryBtn} onClick={placeOrder}>
              {L(locale, 'Place order', '提交訂單', '提交订单')} →
            </button>
          </Box>
        </Box>
      ) : null}

      {view === 'done' ? (
        <Box sx={styles.section}>
          <Box sx={styles.successCard}>
            <Text sx={styles.successIcon}>✓</Text>
            <Heading as="h3" sx={styles.h3}>{L(locale, 'Order confirmed', '訂單已確認', '订单已确认')}</Heading>
            <Text as="p" sx={styles.muted}>
              {L(locale, 'Order', '訂單', '订单')} {order} · {L(locale, 'A confirmation email has been sent.', '確認電郵已發送。', '确认邮件已发送。')}
            </Text>
            <button type="button" sx={styles.primaryBtn} onClick={() => setView('shop')}>
              {L(locale, 'Continue shopping', '繼續購物', '继续购物')}
            </button>
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}

const styles = {
  wrap: { backgroundColor: C.bg, borderRadius: 14, overflow: 'hidden', border: `1px solid ${C.border}`, fontFamily: 'Ubuntu, sans-serif', color: C.ink },
  topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', px: [3, null, 4], py: 3, backgroundColor: '#fff', borderBottom: `1px solid ${C.border}` },
  brand: { fontWeight: 700, letterSpacing: '0.5px', fontSize: 2, cursor: 'pointer', color: C.ink },
  nav: { display: 'flex', gap: 2 },
  navBtn: { border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.ink, borderRadius: 18, px: 3, py: 2, fontSize: 0, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { borderColor: C.accent, color: C.accent } },
  section: { px: [3, null, 5], py: [4, null, 5] },
  eyebrow: { display: 'block', fontSize: 0, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: C.accent, mb: 2 },
  h3: { fontSize: [2, null, 3], fontWeight: 700, color: C.ink, mb: 2 },
  muted: { fontSize: 1, lineHeight: 1.7, color: C.muted, mb: 3 },
  detailText: { fontSize: 1, lineHeight: 1.7, color: C.muted, mb: 3 },
  smallMuted: { fontSize: 0, lineHeight: 1.6, color: C.muted, mt: 2 },
  productGrid: { display: 'grid', gridTemplateColumns: ['1fr', null, 'repeat(3, 1fr)'], gap: 3, mt: 4 },
  productCard: { backgroundColor: C.card, border: `1px solid ${C.border}`, borderRadius: 14, p: 3, cursor: 'pointer', '&:hover': { borderColor: C.accent, transform: 'translateY(-2px)' }, transition: 'all 0.2s' },
  productVisual: { height: 130, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 },
  productIcon: { fontSize: '42px' },
  productIconLarge: { fontSize: '84px' },
  productIconSmall: { fontSize: '24px' },
  productName: { display: 'block', fontWeight: 700, fontSize: 1, color: C.ink, mb: 1 },
  productNotes: { display: 'block', fontSize: 0, color: C.muted, mb: 2 },
  price: { display: 'block', fontSize: 1, fontWeight: 700, color: C.accent },
  productDetail: { display: 'grid', gridTemplateColumns: ['1fr', null, '0.9fr 1.1fr'], gap: 4, alignItems: 'center', mb: 4 },
  detailVisual: { height: 220, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  detailInfo: { minWidth: 0 },
  priceLarge: { display: 'block', fontSize: 3, fontWeight: 700, color: C.accent, mb: 3 },
  qtyRow: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 },
  qtyRowSmall: { display: 'flex', alignItems: 'center', gap: 1 },
  qtyBtn: { width: 34, height: 34, borderRadius: '50%', border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.ink, fontSize: 2, cursor: 'pointer' },
  qtyBtnSmall: { width: 26, height: 26, borderRadius: '50%', border: `1px solid ${C.border}`, backgroundColor: '#fff', color: C.ink, fontSize: 1, cursor: 'pointer' },
  qtyValue: { fontWeight: 700, minWidth: 22, textAlign: 'center' },
  primaryBtn: { border: 'none', backgroundColor: C.ink, color: '#fff', borderRadius: 22, px: 4, py: 2, fontSize: 1, fontWeight: 700, cursor: 'pointer', fontFamily: 'Ubuntu, sans-serif', '&:hover': { backgroundColor: C.accent } },
  linkBtn: { border: 'none', background: 'transparent', color: C.accent, fontWeight: 700, fontSize: 1, cursor: 'pointer', padding: 0, fontFamily: 'Ubuntu, sans-serif' },
  empty: { backgroundColor: C.card, border: `1px solid ${C.border}`, borderRadius: 14, p: 5, textAlign: 'center' },
  cartRow: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3, p: 3, mb: 2, backgroundColor: C.card, border: `1px solid ${C.border}`, borderRadius: 12 },
  cartThumb: { width: 54, height: 54, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cartInfo: { flex: 1, minWidth: 140 },
  linePrice: { fontWeight: 700, color: C.ink, minWidth: 70, textAlign: 'right' },
  totals: { mt: 4, p: 3, backgroundColor: C.card, border: `1px solid ${C.border}`, borderRadius: 12 },
  totalLine: { display: 'block', fontSize: 1, color: C.muted, mb: 1 },
  totalBig: { display: 'block', fontSize: 2, fontWeight: 700, color: C.ink },
  actionsRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3, mt: 4 },
  formGrid: { display: 'grid', gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'], gap: 3, mb: 4 },
  label: { display: 'block', fontSize: 0, fontWeight: 700, color: C.ink, mb: 1 },
  input: { width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, px: 2, py: 2, fontSize: 1, backgroundColor: '#fff', color: C.ink, fontFamily: 'Ubuntu, sans-serif' },
  successCard: { textAlign: 'center', p: 5, backgroundColor: C.card, border: `1px solid ${C.border}`, borderRadius: 14 },
  successIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 46, height: 46, borderRadius: '50%', backgroundColor: '#e8f5ec', color: '#2f7d4f', fontSize: 2, fontWeight: 700, mb: 2 },
};
