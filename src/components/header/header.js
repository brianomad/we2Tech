/** @jsx jsx */
import { jsx, Box, Flex, Image, Button, Text } from 'theme-ui';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { scroller } from 'react-scroll';
import { DrawerProvider } from '../../contexts/drawer/drawer.provider';
import menuItems from './header.data';
import { IoIosArrowDown } from 'react-icons/io';
import Logo from 'assets/we2Tech/we2Tech_logo.png';
import { useLocale, localizedPath, stripLocalePrefix } from '../../locales';
import LanguageSwitcher from '../language-switcher';
import { getServicesCopy } from '../../locales/services-copy';
import { extraServices, EXTRA_SERVICE_SLUGS } from '../../data/extra-services';
import { ServiceIcon } from './service-icons';

import MobileDrawer from './mobile-drawer';

const serviceSlugs = [
  '/services/mobile-app-development',
  '/services/web-app-development',
  '/services/ui-ux-design',
  '/services/server-deployment',
  '/services/maintenance-support',
];

export default function Header({ className }) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const isHome = router.pathname === '/' || router.pathname === '/[locale]';
  const [servicesOpen, setServicesOpen] = useState(false);

  const currentBase = stripLocalePrefix(router.asPath).split('?')[0];

  const smoothScroll = (e, target) => {
    if (!isHome) return;
    e.preventDefault();
    scroller.scrollTo(target === 'home' ? 'home' : target, {
      smooth: true,
      offset: -70,
      duration: 500,
    });
  };

  const renderNavItem = ({ path, labelKey }, i) => {
    const isActive =
      path === 'home' ? currentBase === '/' : currentBase === path;
    if (path.startsWith('/')) {
      return (
        <Link passHref href={localizedPath(locale, path)} key={i}>
          <a className={isActive ? 'active' : undefined}>{t(labelKey)}</a>
        </Link>
      );
    }
    const href = path === 'home' ? localizedPath(locale, '/') : localizedPath(locale, `/#${path}`);
    return (
      <Link passHref href={href} key={i}>
        <a
          className={isActive ? 'active' : undefined}
          onClick={(e) => smoothScroll(e, path)}>
          {t(labelKey)}
        </a>
      </Link>
    );
  };

  const renderServices = (
    <Box sx={styles.dropdownWrap} onMouseLeave={() => setServicesOpen(false)}>
      <Box
        sx={styles.dropdownTrigger}
        className={
          currentBase.startsWith('/services') &&
          currentBase !== '/services/it-consulting-security' &&
          currentBase !== '/services/it-staffing-outsourcing'
            ? 'active'
            : undefined
        }
        onMouseEnter={() => setServicesOpen(true)}
        onClick={() => setServicesOpen(!servicesOpen)}>
        {t('nav.services')}
        <Box sx={{ ...styles.caret, ...(servicesOpen ? styles.caretOpen : {}) }}>
          <IoIosArrowDown />
        </Box>
      </Box>
      {servicesOpen && (
        <Box sx={styles.dropdown}>
          <Link href={localizedPath(locale, '/services')} passHref>
            <a
              className={currentBase === '/services' ? 'active' : undefined}
              onClick={() => setServicesOpen(false)}>
              <Box as="span" sx={styles.dropdownIcon}>
                <ServiceIcon slug="all" />
              </Box>
              {getServicesCopy(locale).allServices}
            </a>
          </Link>
          {serviceSlugs.map((path, i) => {
            const isActive = currentBase === path;
            return (
              <Link key={path} href={localizedPath(locale, path)} passHref>
                <a
                  className={isActive ? 'active' : undefined}
                  onClick={() => setServicesOpen(false)}>
                  <Box as="span" sx={styles.dropdownIcon}>
                    <ServiceIcon slug={path.replace('/services/', '')} />
                  </Box>
                  {t(`serviceNames.${i}`)}
                </a>
              </Link>
            );
          })}
          {EXTRA_SERVICE_SLUGS.map((slug) => {
            const path = `/services/${slug}`;
            const entry = extraServices[slug][locale] || extraServices[slug].en;
            return (
              <Link key={slug} href={localizedPath(locale, path)} passHref>
                <a
                  className={currentBase === path ? 'active' : undefined}
                  onClick={() => setServicesOpen(false)}>
                  <Box as="span" sx={styles.dropdownIcon}>
                    <ServiceIcon slug={slug} />
                  </Box>
                  {entry.name}
                </a>
              </Link>
            );
          })}
        </Box>
      )}
    </Box>
  );

  const renderCta = (
    <a href={localizedPath(locale, '/contact')}>
      <Button variant="whiteButton" sx={styles.cta}>{t('cta.getQuote')}</Button>
    </a>
  );

  return (
    <DrawerProvider>
      <header id="header" sx={styles.header} className={className}>
        <Link passHref href={localizedPath(locale, '/')}>
          <a>
            <Image
              src={Logo}
              alt="we2Tech — Hong Kong app and web development"
              width="168"
              height="42"
              sx={styles.logo} />
          </a>
        </Link>
        <Box sx={styles.contextContainer}>
          <Flex as="nav" sx={styles.nav}>
            {menuItems.map((item, i) => {
              if (item.path === 'services') return renderServices;
              return renderNavItem(item, i);
            })}
          </Flex>
          <LanguageSwitcher light />
          {renderCta}
        </Box>
        <MobileDrawer />
      </header>
    </DrawerProvider>
  );
}

const styles = {
  header: {
    width: '100%',
    position: 'fixed',
    top: 0,
    left: 0,
    display: 'flex',
    pl: 4,
    pr: 4,
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'teal',
    py: ['12px', null, '15px'],
    borderBottom: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    transition: 'all 0.4s ease',
    '&.sticky': {
      backgroundColor: 'teal',
      py: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    },
  },
  logo: {
    height: ['36px', null, '42px'],
    width: 'auto',
    display: 'block',
  },
  contextContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    '@media screen and (max-width: 1120px)': {
      display: 'none',
    },
  },
  nav: {
    alignItems: 'center',
    gap: 2,
    '& > a': {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 0,
      fontWeight: 700,
      color: 'white',
      px: 3,
      py: '8px',
      borderRadius: '999px',
      backgroundColor: 'rgba(255,255,255,0.12)',
      border: '1px solid',
      borderColor: 'rgba(255,255,255,0.25)',
      cursor: 'pointer',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      transition: 'all 0.2s',
      textDecoration: 'none',
      fontFamily: 'Ubuntu',
      '&:hover, &.active': {
        backgroundColor: 'cyan',
        color: 'teal',
        borderColor: 'cyan',
      },
    },
  },
  dropdownWrap: {
    position: 'relative',
  },
  dropdownTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    fontSize: 0,
    fontWeight: 700,
    color: 'white',
    px: 3,
    py: '8px',
    borderRadius: '999px',
    backgroundColor: 'rgba(255,255,255,0.12)',
    border: '1px solid',
    borderColor: 'rgba(255,255,255,0.25)',
    cursor: 'pointer',
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
    fontFamily: 'Ubuntu',
    '&:hover, &.active': {
      backgroundColor: 'cyan',
      color: 'teal',
      borderColor: 'cyan',
    },
  },
  caret: {
    display: 'flex',
    alignItems: 'center',
    transition: 'transform 0.2s',
  },
  caretOpen: {
    transform: 'rotate(180deg)',
  },
  dropdownIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '18px',
    flexShrink: 0,
    color: 'teal',
    fontSize: '14px',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    minWidth: 240,
    maxHeight: '70vh',
    overflowY: 'auto',
    backgroundColor: 'white',
    borderRadius: 10,
    boxShadow: '0 15px 40px rgba(0,0,0,0.15)',
    py: 2,
    zIndex: 999,
    a: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      color: 'heading',
      px: 4,
      py: 2,
      fontSize: 1,
      fontWeight: 500,
      whiteSpace: 'nowrap',
      textDecoration: 'none',
      '&:hover, &:focus': {
        textDecoration: 'none',
      },
      '&:hover': {
        color: 'teal',
        backgroundColor: 'background_secondary',
      },
      '&.active': {
        color: 'teal',
        backgroundColor: 'background_secondary',
        fontWeight: 700,
        borderLeft: '3px solid',
        borderLeftColor: 'teal',
      },
    },
  },
  cta: {
    py: '9px',
    px: '20px',
    fontSize: 0,
    fontFamily: 'Ubuntu',
    whiteSpace: 'nowrap',
  },
};
