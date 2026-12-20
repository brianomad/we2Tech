/** @jsx jsx */
import { jsx, Box, Grid, Container, Heading, Text, Flex } from 'theme-ui';
import Link from 'next/link';
import { BiPhoneCall, BiMailSend, BiTime } from 'react-icons/bi';
import { GoLocation } from 'react-icons/go';
import { FaInstagram, FaWhatsapp, FaArrowRight } from 'react-icons/fa';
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
  const mapsUrl =
    'https://www.google.com/maps/dir/?api=1&destination=822+Lai+Chi+Kok+Road+Cheung+Sha+Wan+Kowloon+Hong+Kong';

  const exploreLinks = [
    { path: '/cases', label: t('footer.demoCases') },
    { path: '/services/it-consulting-security', label: extraName('it-consulting-security') },
    { path: '/services/it-staffing-outsourcing', label: extraName('it-staffing-outsourcing') },
    { path: '/blog/it-consulting-outsourcing-hong-kong-guide', label: t('footer.itGuide') },
    { path: '/blog', label: t('nav.insights') },
    { path: '/industries', label: getServicesCopy(locale).industries },
    { path: '/about', label: t('nav.about') },
    { path: '/faq', label: t('nav.faq') },
    { path: '/contact', label: t('nav.contact') },
  ];

  const footerServices = [
    { path: '/services/mobile-app-development', label: t('serviceNames.0') },
    { path: '/services/web-app-development', label: t('serviceNames.1') },
    { path: '/services/ui-ux-design', label: t('serviceNames.2') },
    { path: '/services/server-deployment', label: t('serviceNames.3') },
    { path: '/services/maintenance-support', label: t('serviceNames.4') },
    { path: '/services/hardware-iot-development', label: extraName('hardware-iot-development') },
    { path: '/services/event-technology', label: extraName('event-technology') },
  ];

  return (
    <footer sx={styles.footer}>
      <Container sx={styles.container}>
        <Box sx={styles.ctaStrip}>
          <Box sx={styles.ctaCopy}>
            <Text sx={styles.ctaEyebrow}>{t('footer.ctaEyebrow')}</Text>
            <Heading as="h2" sx={styles.ctaTitle}>{t('footer.ctaTitle')}</Heading>
            <Text as="p" sx={styles.ctaText}>{t('footer.ctaText')}</Text>
          </Box>
          <Flex sx={styles.ctaActions}>
            <Link href={localizedPath(locale, '/contact')} passHref>
              <a sx={styles.ctaPrimary}>
                {t('cta.getQuote')} <FaArrowRight />
              </a>
            </Link>
            <a
              href="https://wa.me/85253968435"
              target="_blank"
              rel="noopener noreferrer"
              sx={styles.ctaSecondary}>
              <FaWhatsapp /> {t('cta.chatWhatsapp')}
            </a>
          </Flex>
        </Box>

        <Grid sx={styles.topGrid}>
          <Box sx={styles.about}>
            <Heading as="h3" sx={styles.brand}>we2Tech</Heading>
            <Text as="p" sx={styles.blurb}>{t('footer.blurb')}</Text>
            <Flex sx={styles.social}>
              <a
                href="https://www.instagram.com/we2tech/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram">
                <FaInstagram />
              </a>
              <a
                href="https://wa.me/85253968435"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp">
                <FaWhatsapp />
              </a>
            </Flex>
            <Box sx={styles.switcher}>
              <LanguageSwitcher light align="left" />
            </Box>
          </Box>

          <Box as="nav" aria-label={t('footer.explore')} sx={styles.links}>
            <Heading as="h4" sx={styles.heading}>{t('footer.explore')}</Heading>
            {exploreLinks.map((item) => (
              <Link key={item.path} passHref href={localizedPath(locale, item.path)}>
                <a>{item.label}</a>
              </Link>
            ))}
          </Box>

          <Box as="nav" aria-label={t('footer.services')} sx={styles.links}>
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
            <Heading as="h4" sx={styles.contactHeading}>{t('footer.contactUs')}</Heading>

            <Flex sx={styles.contactItem}>
              <Box sx={styles.contactIcon}><GoLocation size="22px" /></Box>
              <Box sx={styles.contactItemBody}>
                <Text sx={styles.contactTitle}>{t('footer.address')}</Text>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" sx={styles.contactLink}>
                  WEST WING 2/F, 822 LAI CHI KOK ROAD, CHEUNG SHA WAN, KOWLOON, HONG KONG
                </a>
              </Box>
            </Flex>

            <Flex sx={styles.contactItem}>
              <Box sx={styles.contactIcon}><BiMailSend size="22px" /></Box>
              <Box sx={styles.contactItemBody}>
                <Text sx={styles.contactTitle}>{t('footer.email')}</Text>
                <a href="mailto:enquiry@we2tech.pro" sx={styles.contactLink}>
                  enquiry@we2tech.pro
                </a>
              </Box>
            </Flex>

            <Flex sx={styles.contactItem}>
              <Box sx={styles.contactIcon}><BiPhoneCall size="22px" /></Box>
              <Box sx={styles.contactItemBody}>
                <Text sx={styles.contactTitle}>{t('footer.telephone')}</Text>
                <a href="tel:+85253968435" sx={styles.contactLink}>
                  +852 5396 8435
                </a>
              </Box>
            </Flex>

            <Flex sx={styles.contactItemLast}>
              <Box sx={styles.contactIcon}><BiTime size="22px" /></Box>
              <Box sx={styles.contactItemBody}>
                <Text sx={styles.contactTitle}>{t('footer.hours')}</Text>
                <Text sx={styles.contactText}>{t('footer.hoursValue')}</Text>
              </Box>
            </Flex>

            <a
              href="https://wa.me/85253968435"
              target="_blank"
              rel="noopener noreferrer"
              sx={styles.whatsappBtn}>
              <FaWhatsapp /> {t('cta.chatWhatsapp')}
            </a>
          </Box>
        </Grid>
      </Container>

      <Box sx={styles.bottom}>
        <Container sx={styles.bottomInner}>
          <Text sx={styles.copyright}>
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </Text>
          <Flex sx={styles.legalLinks}>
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
            <span>·</span>
            <Box as="button" type="button" onClick={openCookieSettings} sx={styles.cookieBtn}>
              {getCookieCopy(locale).settings}
            </Box>
          </Flex>
        </Container>
      </Box>
    </footer>
  );
}

const styles = {
  footer: {
    position: 'relative',
    backgroundColor: '#006D6D',
    backgroundImage:
      'radial-gradient(circle at 12% 0%, rgba(127,253,253,0.12), transparent 32%), linear-gradient(180deg, #006D6D 0%, #004E4E 100%)',
  },
  container: {
    py: [6, null, 8],
  },
  ctaStrip: {
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 5,
    p: [5, null, 7],
    mb: [6, null, 8],
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.14)',
    boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
    '&::after': {
      content: '""',
      position: 'absolute',
      width: 280,
      height: 280,
      borderRadius: '50%',
      top: -170,
      right: -80,
      background: 'radial-gradient(circle, rgba(127,253,253,0.16), transparent 65%)',
      pointerEvents: 'none',
    },
  },
  ctaCopy: {
    position: 'relative',
    zIndex: 1,
    flex: '1 1 340px',
    minWidth: 0,
  },
  ctaEyebrow: {
    display: 'block',
    color: 'cyan',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1.8px',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  ctaTitle: {
    color: 'white',
    fontSize: [5, null, 7],
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    lineHeight: 1.25,
    letterSpacing: '-0.5px',
    mb: 2,
  },
  ctaText: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 1,
    lineHeight: 1.75,
    fontFamily: 'Ubuntu',
    m: 0,
    maxWidth: '560px',
  },
  ctaActions: {
    position: 'relative',
    zIndex: 1,
    flexWrap: 'wrap',
    gap: 3,
  },
  ctaPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'white',
    color: 'teal',
    borderRadius: 10,
    px: 4,
    py: 3,
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
    transition: 'all 0.2s',
    '&:hover': { backgroundColor: 'cyan', transform: 'translateY(-1px)' },
  },
  ctaSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: '1px solid rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    color: 'white',
    borderRadius: 10,
    px: 4,
    py: 3,
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
    '&:hover': { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.5)' },
  },
  topGrid: {
    gridGap: ['40px 28px', null, '44px 32px'],
    gridTemplateColumns: [
      'repeat(1,1fr)',
      null,
      'repeat(2,1fr)',
      'repeat(2,1fr)',
      '1.25fr 0.95fr 1.05fr 1.15fr',
    ],
  },
  about: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    minWidth: 0,
  },
  brand: {
    position: 'relative',
    color: 'white',
    fontFamily: 'Ubuntu',
    fontSize: 4,
    fontWeight: 700,
    letterSpacing: '-0.4px',
    mb: 4,
    pb: 2,
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: 32,
      height: 2,
      borderRadius: 2,
      backgroundColor: 'cyan',
    },
  },
  blurb: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 1,
    lineHeight: 1.85,
    fontFamily: 'Ubuntu',
    m: 0,
    mb: 4,
    maxWidth: '300px',
  },
  social: {
    gap: 2,
    a: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 38,
      height: 38,
      borderRadius: '50%',
      backgroundColor: 'transparent',
      border: '1px solid rgba(255,255,255,0.24)',
      color: 'white',
      fontSize: 2,
      transition: 'all 0.25s',
      '&:hover': {
        backgroundColor: 'cyan',
        borderColor: 'cyan',
        color: 'teal',
      },
    },
  },
  switcher: {
    mt: 5,
  },
  links: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    minWidth: 0,
    a: {
      color: 'rgba(255,255,255,0.78)',
      fontSize: 1,
      lineHeight: 1.95,
      fontFamily: 'Ubuntu',
      textDecoration: 'none',
      transition: 'color 0.2s, transform 0.2s',
      '&:hover': {
        color: 'white',
        transform: 'translateX(2px)',
      },
    },
  },
  heading: {
    color: 'cyan',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    mb: 4,
    fontFamily: 'Ubuntu',
  },
  contactBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    backgroundColor: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.14)',
    borderRadius: 16,
    p: [4, null, 5],
    boxShadow: '0 16px 40px rgba(0,0,0,0.16)',
    minWidth: 0,
    width: '100%',
  },
  contactHeading: {
    color: 'white',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1.4px',
    mb: 4,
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
  contactItemLast: {
    alignItems: 'flex-start',
    gap: 3,
    justifyContent: 'flex-start',
    width: '100%',
    minWidth: 0,
    mb: 3,
  },
  contactItemBody: {
    flex: 1,
    minWidth: 0,
  },
  contactIcon: {
    color: 'cyan',
    flexShrink: 0,
    mt: '1px',
  },
  contactTitle: {
    display: 'block',
    color: 'rgba(255,255,255,0.52)',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    mb: 1,
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
  },
  contactText: {
    display: 'block',
    color: 'rgba(255,255,255,0.86)',
    fontSize: 1,
    lineHeight: 1.7,
    fontFamily: 'Ubuntu',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word',
  },
  contactLink: {
    display: 'block',
    color: 'rgba(255,255,255,0.86)',
    fontSize: 1,
    lineHeight: 1.7,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word',
    transition: 'color 0.2s',
    '&:hover': {
      color: 'cyan',
    },
  },
  whatsappBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    width: '100%',
    backgroundColor: 'white',
    color: 'teal',
    borderRadius: 10,
    px: 4,
    py: 3,
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    transition: 'background-color 0.2s',
    '&:hover': { backgroundColor: 'cyan' },
  },
  bottom: {
    backgroundColor: 'rgba(0,0,0,0.16)',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    py: 4,
  },
  bottomInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
  },
  copyright: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 0,
    fontFamily: 'Ubuntu',
  },
  legalLinks: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    fontSize: 0,
    fontFamily: 'Ubuntu',
    a: {
      color: 'rgba(255,255,255,0.78)',
      textDecoration: 'none',
      transition: 'color 0.2s',
      '&:hover': { color: 'cyan' },
    },
    span: { color: 'rgba(255,255,255,0.32)' },
  },
  cookieBtn: {
    p: 0,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'rgba(255,255,255,0.78)',
    fontSize: 0,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    transition: 'color 0.2s',
    '&:hover': { color: 'cyan' },
  },
};
