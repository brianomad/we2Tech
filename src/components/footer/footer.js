/** @jsx jsx */
import { jsx, Box, Grid, Container, Heading, Text, Flex } from 'theme-ui';
import Link from 'next/link';
import { BiPhoneCall, BiMailSend } from "react-icons/bi";
import { GoLocation } from "react-icons/go";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { useLocale, localizedPath } from '../../locales';
import { getServicesCopy } from '../../locales/services-copy';
import LanguageSwitcher from '../language-switcher';
import { extraServices } from '../../data/extra-services';
import { getCookieCopy } from '../../locales/cookie-copy';
import { openCookieSettings } from '../cookie-consent';

export default function Footer() {
  const { locale, t } = useLocale();
  const extraName = (slug) =>
    (extraServices[slug][locale] || extraServices[slug].en).name;

  const contact = [
    {
      id: 1,
      icon: <GoLocation size="28px" />,
      title: t('footer.address'),
      text: 'WEST WING 2/F, 822 LAI CHI KOK ROAD, CHEUNG SHA WAN, KOWLOON, HONG KONG'
    },
    {
      id: 2,
      icon: <BiMailSend size="28px" />,
      title: t('footer.email'),
      text: 'enquiry@we2tech.pro'
    },
    {
      id: 3,
      icon: <BiPhoneCall size="28px" />,
      title: t('footer.telephone'),
      text: '+852 5396 8435'
    }
  ];

  const exploreLinks = [
    { path: '/blog/it-consulting-outsourcing-hong-kong-guide', label: t('footer.itGuide') },
    { path: '/cases/projects', label: t('footer.realProjects') },
    { path: '/cases', label: t('footer.demoCases') },
    { path: '/blog', label: t('nav.insights') },
    { path: '/industries', label: getServicesCopy(locale).industries },
    { path: '/about', label: t('nav.about') },
    { path: '/faq', label: t('nav.faq') },
    { path: '/contact', label: t('nav.contact') },
  ];

  const footerServices = [
    { path: '/services/mobile-app-development', label: t('serviceNames.0') },
    { path: '/services/web-app-development', label: t('serviceNames.1') },
    { path: '/services/it-consulting-security', label: extraName('it-consulting-security') },
    { path: '/services/it-staffing-outsourcing', label: extraName('it-staffing-outsourcing') },
    { path: '/services/ui-ux-design', label: t('serviceNames.2') },
    { path: '/services/server-deployment', label: t('serviceNames.3') },
    { path: '/services/hardware-iot-development', label: extraName('hardware-iot-development') },
    { path: '/services/event-technology', label: extraName('event-technology') },
    { path: '/services/maintenance-support', label: t('serviceNames.4') },
  ];

  return (
    <footer sx={styles.footer}>
      <Container sx={styles.container}>
        <Grid sx={styles.topGrid}>
          <Box sx={styles.about}>
            <Heading as="h3" sx={styles.brand}>[ we2Tech Ltd ]</Heading>
            <Text sx={styles.blurb}>
              {t('footer.blurb')}
            </Text>
            <Flex sx={styles.social}>
              <a href={localizedPath(locale, '/#instagram')} aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://wa.me/85253968435" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <FaWhatsapp />
              </a>
            </Flex>
            <Box sx={styles.companyLinks}>
              <Link passHref href={localizedPath(locale, '/careers')}>
                <a>{t('nav.careers')}</a>
              </Link>
              <span>·</span>
              <Link passHref href={localizedPath(locale, '/privacy')}>
                <a>{t('footer.privacy')}</a>
              </Link>
              <span>·</span>
              <Link passHref href={localizedPath(locale, '/terms')}>
                <a>{t('footer.terms')}</a>
              </Link>
            </Box>
            <Box sx={styles.switcher}>
              <LanguageSwitcher light align="left" />
            </Box>
          </Box>

          <Box sx={styles.links}>
            <Heading as="h4" sx={styles.heading}>{t('footer.explore')}</Heading>
            {exploreLinks.map((item) => (
              <Link key={item.path} passHref href={localizedPath(locale, item.path)}>
                <a>{item.label}</a>
              </Link>
            ))}
          </Box>

          <Box sx={styles.links}>
            <Heading as="h4" sx={styles.heading}>{t('footer.services')}</Heading>
            <Link passHref href={localizedPath(locale, '/services')}>
              <a>{getServicesCopy(locale).allServices}</a>
            </Link>
            {footerServices.map((item) => (
              <Link key={item.path} passHref href={localizedPath(locale, item.path)}>
                <a>{item.label}</a>
              </Link>
            ))}
          </Box>

          <Box sx={styles.contactBox}>
            <Heading as="h4" sx={styles.heading}>{t('footer.contactUs')}</Heading>
            {contact.map((item) => (
              <Flex sx={styles.contactItem} key={item.id}>
                <Box sx={styles.contactIcon}>{item.icon}</Box>
                <Box sx={styles.contactItemBody}>
                  <Text sx={styles.contactTitle}>{item.title}</Text>
                  <Text sx={styles.contactText}>{item.text}</Text>
                </Box>
              </Flex>
            ))}
          </Box>
        </Grid>
      </Container>
      <Box sx={styles.bottom}>
        <Text sx={styles.copyright}>
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </Text>
        <Box
          as="button"
          type="button"
          onClick={openCookieSettings}
          sx={styles.cookieBtn}>
          {getCookieCopy(locale).settings}
        </Box>
      </Box>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: 'teal',
  },
  container: {
    py: [6, null, 7],
  },
  topGrid: {
    gridGap: ['40px 30px', null, '40px'],
    gridTemplateColumns: [
      'repeat(1,1fr)',
      null,
      'repeat(2,1fr)',
      'repeat(2,1fr)',
      '1.1fr 0.85fr 1fr 1.1fr',
    ],
  },
  about: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: ['center', null, 'flex-start'],
    textAlign: ['center', null, 'left'],
    minWidth: 0,
  },
  brand: {
    color: 'white',
    fontFamily: 'Ubuntu',
    fontSize: 4,
    fontWeight: 700,
    mb: 3,
  },
  blurb: {
    color: 'white',
    fontSize: 1,
    lineHeight: 1.9,
    opacity: 0.9,
    fontFamily: 'Ubuntu',
    mb: 4,
  },
  social: {
    gap: 3,
    a: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: ['40px', null, '44px'],
      height: ['40px', null, '44px'],
      borderRadius: '50%',
      backgroundColor: 'rgba(255,255,255,0.15)',
      color: 'white',
      fontSize: 4,
      transition: 'all 0.25s',
      '&:hover': {
        backgroundColor: 'cyan',
        color: 'teal',
      },
    },
  },
  switcher: {
    mt: [3, null, 4],
  },
  companyLinks: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    mt: 3,
    a: {
      color: 'white',
      fontSize: 0,
      fontWeight: 700,
      textDecoration: 'none',
      '&:hover': { color: 'cyan' },
    },
    span: {
      color: 'rgba(255,255,255,0.5)',
    },
  },
  links: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: ['center', null, 'flex-start'],
    textAlign: ['center', null, 'left'],
    minWidth: 0,
    a: {
      color: 'white',
      fontSize: 1,
      lineHeight: 2.2,
      cursor: 'pointer',
      opacity: 0.9,
      fontFamily: 'Ubuntu',
      textDecoration: 'none',
      transition: 'all 0.25s',
      '&::after': {
        content: '"\\2009\\2192"',
        opacity: 0,
        transform: 'translateX(-4px)',
        transition: 'all 0.25s',
        display: 'inline-block',
      },
      '&:hover': {
        color: 'cyan',
        opacity: 1,
      },
      '&:hover::after': {
        opacity: 1,
        transform: 'translateX(0)',
      },
    },
  },
  contactBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    backgroundColor: 'white',
    borderRadius: 12,
    p: [4, null, 5],
    boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
    minWidth: 0,
    width: '100%',
    '& > h4': {
      color: 'teal',
    },
  },
  heading: {
    color: 'white',
    fontSize: 3,
    fontWeight: 700,
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  contactItem: {
    alignItems: 'flex-start',
    mb: 3,
    gap: 3,
    justifyContent: 'flex-start',
    width: '100%',
    minWidth: 0,
  },
  contactItemBody: {
    flex: 1,
    minWidth: 0,
  },
  contactIcon: {
    color: 'teal',
    fontSize: 4,
    flexShrink: 0,
    mt: '2px',
  },
  contactTitle: {
    color: 'heading',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  contactText: {
    color: 'text',
    fontSize: 1,
    lineHeight: 1.8,
    fontFamily: 'Ubuntu',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word',
  },
  bottom: {
    borderTop: '1px solid',
    borderTopColor: 'rgba(255,255,255,0.2)',
    py: 4,
    textAlign: 'center',
  },
  copyright: {
    color: 'white',
    fontSize: 1,
    fontFamily: 'Ubuntu',
    opacity: 0.9,
  },
  cookieBtn: {
    display: 'inline-block',
    mt: 2,
    p: 0,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'white',
    fontSize: 0,
    fontFamily: 'Ubuntu',
    textDecoration: 'underline',
    opacity: 0.8,
    '&:hover': {
      opacity: 1,
      color: 'cyan',
    },
  },
};
