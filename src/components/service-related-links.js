/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import SectionHeader from './section-header';
import { useLocale, localizedPath } from '../locales';

const RELATED = {
  'mobile-app-development': [
    { path: '/blog/iot-hardware-product-development-guide', key: 'iot' },
    { path: '/blog/event-app-checklist', key: 'event' },
    { path: '/industries', key: 'industries' },
  ],
  'web-app-development': [
    { path: '/blog/wordpress-vs-custom-web-development', key: 'wordpress' },
    { path: '/industries', key: 'industries' },
    { path: '/services/server-deployment', key: 'deployment' },
  ],
  'ui-ux-design': [
    { path: '/blog/event-app-checklist', key: 'event' },
    { path: '/blog/wordpress-vs-custom-web-development', key: 'wordpress' },
    { path: '/services/mobile-app-development', key: 'mobile' },
  ],
  'server-deployment': [
    { path: '/blog/iot-hardware-product-development-guide', key: 'iot' },
    { path: '/blog/wordpress-vs-custom-web-development', key: 'wordpress' },
    { path: '/services/maintenance-support', key: 'maintenance' },
  ],
  'maintenance-support': [
    { path: '/blog/wordpress-vs-custom-web-development', key: 'wordpress' },
    { path: '/services/server-deployment', key: 'deployment' },
    { path: '/services/it-consulting-security', key: 'security' },
  ],
  'hardware-iot-development': [
    { path: '/blog/iot-hardware-product-development-guide', key: 'iot' },
    { path: '/blog/event-app-checklist', key: 'event' },
    { path: '/industries/logistics', key: 'logistics' },
  ],
  'event-technology': [
    { path: '/blog/event-app-checklist', key: 'event' },
    { path: '/services/hardware-iot-development', key: 'hardware' },
    { path: '/services/mobile-app-development', key: 'mobile' },
  ],
  'it-consulting-security': [
    { path: '/blog/it-consulting-outsourcing-hong-kong-guide', key: 'itGuide' },
    { path: '/services/it-staffing-outsourcing', key: 'outsourcing' },
    { path: '/services/server-deployment', key: 'deployment' },
  ],
  'it-staffing-outsourcing': [
    { path: '/blog/it-consulting-outsourcing-hong-kong-guide', key: 'itGuide' },
    { path: '/services/it-consulting-security', key: 'security' },
    { path: '/industries', key: 'industries' },
  ],
};

const LABELS = {
  en: {
    eyebrow: 'Related reading',
    title: 'Go deeper',
    iot: 'IoT & hardware product development guide',
    event: 'Event app checklist',
    wordpress: 'WordPress vs custom web development',
    industries: 'Industries we serve',
    deployment: 'Server deployment & cloud hosting',
    maintenance: 'Maintenance & support',
    security: 'IT consulting & security',
    mobile: 'Mobile app development',
    hardware: 'Hardware & IoT development',
    logistics: 'Logistics industry',
    itGuide: 'IT consulting & outsourcing guide for Hong Kong SMEs',
    outsourcing: 'IT staffing & outsourcing',
  },
  zh: {
    eyebrow: '延伸閱讀',
    title: '深入了解',
    iot: '物聯網與硬件產品開發指南',
    event: '活動應用程式檢查清單',
    wordpress: 'WordPress 與自訂網站開發',
    industries: '我們服務的行業',
    deployment: '伺服器部署與雲端託管',
    maintenance: '維護與支援',
    security: 'IT 顧問與安全',
    mobile: '手機應用程式開發',
    hardware: '硬件與物聯網開發',
    logistics: '物流行業',
    itGuide: '香港中小企 IT 顧問與外判指南',
    outsourcing: 'IT 人才外派與外判',
  },
  'zh-cn': {
    eyebrow: '延伸阅读',
    title: '深入了解',
    iot: '物联网与硬件产品开发指南',
    event: '活动应用检查清单',
    wordpress: 'WordPress 与自定义网站开发',
    industries: '我们服务的行业',
    deployment: '服务器部署与云端托管',
    maintenance: '维护与支持',
    security: 'IT 咨询与安全',
    mobile: '移动应用开发',
    hardware: '硬件与物联网开发',
    logistics: '物流行业',
    itGuide: '香港中小企业 IT 咨询与外包指南',
    outsourcing: 'IT 人才派遣与外包',
  },
};

export default function ServiceRelatedLinks({ slug }) {
  const { locale } = useLocale();
  const links = RELATED[slug] || [];
  const labels = LABELS[locale] || LABELS.en;
  if (!links.length) return null;

  return (
    <section sx={styles.section} id="related-reading">
      <Container sx={styles.container}>
        <SectionHeader eyebrow={labels.eyebrow} title={labels.title} icColor={true} />
        <Box sx={styles.grid}>
          {links.map((link) => (
            <Link key={link.path} href={localizedPath(locale, link.path)} passHref>
              <a sx={styles.link}>
                <Text>{labels[link.key]}</Text>
                <Text as="span" sx={styles.arrow}>↗</Text>
              </a>
            </Link>
          ))}
        </Box>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    py: [7, null, 8],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '960px'],
  },
  grid: {
    mt: 4,
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(3,1fr)'],
    gap: 3,
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    p: 4,
    minHeight: '100%',
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 10,
    color: 'heading',
    fontFamily: 'Ubuntu',
    fontSize: 1,
    lineHeight: 1.5,
    textDecoration: 'none',
    transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 10px 24px rgba(0,139,139,0.14)',
      borderColor: 'teal',
    },
  },
  arrow: {
    color: 'teal',
    fontWeight: 700,
  },
};
