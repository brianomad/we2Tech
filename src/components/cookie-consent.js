/** @jsx jsx */
import { jsx, Box, Text, Heading } from 'theme-ui';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale, localizedPath } from '../locales';
import { getCookieCopy } from '../locales/cookie-copy';
import { initGA, logPageView, enableGA, disableGA } from '../analytics';
import { getConsent, setConsent } from '../analytics/consent';

const OPEN_EVENT = 'we2-open-cookie-settings';

export function openCookieSettings() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OPEN_EVENT));
  }
}

export default function CookieConsent() {
  const { locale } = useLocale();
  const copy = getCookieCopy(locale);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getConsent()) setVisible(true);

    const onOpen = () => setVisible(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  if (!visible) return null;

  const accept = () => {
    setConsent('accepted');
    setVisible(false);
    enableGA();
    initGA();
    logPageView();
  };

  const decline = () => {
    setConsent('declined');
    setVisible(false);
    disableGA();
  };

  return (
    <Box role="region" aria-label={copy.title} sx={styles.wrap}>
      <Box sx={styles.card}>
        <Box sx={styles.copy}>
          <Heading as="h2" sx={styles.title}>{copy.title}</Heading>
          <Text as="p" sx={styles.text}>
            {copy.text}{' '}
            <Link href={localizedPath(locale, '/privacy')} passHref>
              <a sx={styles.link}>{copy.privacy}</a>
            </Link>
          </Text>
        </Box>
        <Box sx={styles.actions}>
          <Box as="button" type="button" onClick={decline} sx={styles.declineBtn}>
            {copy.decline}
          </Box>
          <Box as="button" type="button" onClick={accept} sx={styles.acceptBtn}>
            {copy.accept}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

const styles = {
  wrap: {
    position: 'fixed',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1200,
    px: [3, null, 4],
    pb: [3, null, 4],
    display: 'flex',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  card: {
    pointerEvents: 'auto',
    width: '100%',
    maxWidth: '920px',
    display: 'flex',
    flexDirection: ['column', null, 'row'],
    alignItems: ['flex-start', null, 'center'],
    gap: [3, null, 5],
    p: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 14,
    border: '1px solid',
    borderColor: 'border_color',
    boxShadow: '0 18px 50px rgba(15, 33, 55, 0.28)',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  text: {
    fontSize: 0,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  link: {
    color: 'teal',
    fontWeight: 700,
    textDecoration: 'underline',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    flexShrink: 0,
  },
  acceptBtn: {
    appearance: 'none',
    border: 'none',
    cursor: 'pointer',
    px: 4,
    py: '10px',
    borderRadius: 30,
    backgroundColor: 'teal',
    color: 'white',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    transition: 'background-color 0.2s ease',
    '&:hover': {
      backgroundColor: 'secondary',
    },
  },
  declineBtn: {
    appearance: 'none',
    cursor: 'pointer',
    px: 4,
    py: '10px',
    borderRadius: 30,
    backgroundColor: 'white',
    color: 'heading',
    border: '1px solid',
    borderColor: 'border_color',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    transition: 'border-color 0.2s ease',
    '&:hover': {
      borderColor: 'teal',
    },
  },
};
