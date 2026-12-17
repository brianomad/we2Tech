/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import SectionHeader from '../components/section-header';
import Reveal from '../components/reveal';
import { useLocale, localizedPath } from '../locales';

const copy = {
  en: {
    eyebrow: 'Explore',
    title: 'Start with the question you are asking',
    slogan:
      'Practical guides, industry notes and capability pages to help you decide what to build and how to scope it.',
    guides: 'Guides',
    industries: 'Industries',
    capabilities: 'Capabilities',
  },
  zh: {
    eyebrow: '探索',
    title: '由您正在思考的問題開始',
    slogan: '實用指南、行業筆記與能力頁面，協助您決定要建立甚麼，以及如何規劃範圍。',
    guides: '指南',
    industries: '行業',
    capabilities: '服務能力',
  },
  'zh-cn': {
    eyebrow: '探索',
    title: '从您正在思考的问题开始',
    slogan: '实用指南、行业笔记与能力页面，协助您决定要构建什么，以及如何规划范围。',
    guides: '指南',
    industries: '行业',
    capabilities: '服务能力',
  },
};

const GROUPS = [
  {
    key: 'guides',
    links: [
      {
        path: '/blog/iot-hardware-product-development-guide',
        en: 'IoT & hardware product development guide',
        zh: '物聯網與硬件產品開發指南',
        'zh-cn': '物联网与硬件产品开发指南',
      },
      {
        path: '/blog/wordpress-vs-custom-web-development',
        en: 'WordPress vs custom web development',
        zh: 'WordPress 與自訂網站開發',
        'zh-cn': 'WordPress 与自定义网站开发',
      },
      {
        path: '/blog/event-app-checklist',
        en: 'Event app checklist',
        zh: '活動應用程式檢查清單',
        'zh-cn': '活动应用检查清单',
      },
    ],
  },
  {
    key: 'industries',
    links: [
      { path: '/industries', en: 'All industries', zh: '所有行業', 'zh-cn': '所有行业' },
      { path: '/industries/fintech', en: 'Fintech', zh: '金融科技', 'zh-cn': '金融科技' },
      { path: '/industries/healthcare', en: 'Healthcare', zh: '醫療健康', 'zh-cn': '医疗健康' },
      { path: '/industries/logistics', en: 'Logistics', zh: '物流', 'zh-cn': '物流' },
      { path: '/industries/retail', en: 'Retail', zh: '零售', 'zh-cn': '零售' },
    ],
  },
  {
    key: 'capabilities',
    links: [
      {
        path: '/services/hardware-iot-development',
        en: 'Hardware & IoT development',
        zh: '硬件與物聯網開發',
        'zh-cn': '硬件与物联网开发',
      },
      {
        path: '/services/event-technology',
        en: 'Event technology',
        zh: '活動科技',
        'zh-cn': '活动科技',
      },
      {
        path: '/services/it-consulting-security',
        en: 'IT consulting & security',
        zh: 'IT 顧問與安全',
        'zh-cn': 'IT 咨询与安全',
      },
      {
        path: '/services/it-staffing-outsourcing',
        en: 'IT staffing & outsourcing',
        zh: 'IT 人力與外包',
        'zh-cn': 'IT 人力与外包',
      },
    ],
  },
];

export default function Explore() {
  const { locale } = useLocale();
  const text = copy[locale] || copy.en;

  return (
    <section id="explore" sx={styles.section}>
      <Container>
        <SectionHeader eyebrow={text.eyebrow} title={text.title} slogan={text.slogan} icColor={true} />
        <Box sx={styles.grid}>
          {GROUPS.map((group, groupIndex) => (
            <Box key={group.key} sx={styles.col}>
              <Heading as="h2" sx={styles.colTitle}>{text[group.key]}</Heading>
              {group.links.map((link, index) => (
                <Reveal key={link.path} delay={(groupIndex * 0.05) + (index * 0.04)}>
                  <Link href={localizedPath(locale, link.path)} passHref>
                    <a sx={styles.link}>
                      <Text>{link[locale] || link.en}</Text>
                      <Text as="span" sx={styles.arrow}>↗</Text>
                    </a>
                  </Link>
                </Reveal>
              ))}
            </Box>
          ))}
        </Box>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    pt: [8, null, 10],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  grid: {
    mt: [5, null, 7],
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)', 'repeat(3,1fr)'],
    gap: ['28px', null, '36px'],
  },
  col: {
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
    p: [4, null, 5],
  },
  colTitle: {
    fontSize: 2,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
    mb: 3,
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    py: 3,
    borderTop: '1px solid',
    borderColor: 'border_color',
    color: 'heading',
    fontFamily: 'Ubuntu',
    fontSize: 1,
    textDecoration: 'none',
    lineHeight: 1.5,
    '&:hover': { color: 'teal' },
  },
  arrow: {
    color: 'teal',
    fontWeight: 700,
  },
};
