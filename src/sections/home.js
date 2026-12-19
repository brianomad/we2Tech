/** @jsx jsx */
import { jsx, Container, Box, Heading, Text, Button } from 'theme-ui';
import { motion } from 'framer-motion';

import { FaWhatsapp } from 'react-icons/fa';
import { useLocale, localizedPath } from '../locales';
import { usePrefersReducedMotion, fadeUp, staggerChildren } from '../components/motion';

export default function Home() {
  const { locale, t } = useLocale();
  const reduced = usePrefersReducedMotion();

  return (
    <section id="home" sx={styles.section}>
      <picture sx={styles.heroBg}>
        <source srcSet="/images/home-hero.webp" type="image/webp" />
        <img
          src="/images/home-hero.jpg"
          alt=""
          aria-hidden="true"
          width="1600"
          height="900"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          sx={styles.heroImg}
        />
      </picture>
      <Box sx={styles.heroOverlay} />
      <Container sx={styles.heroContainer}>
        <motion.div
          variants={staggerChildren}
          initial={reduced ? false : 'hidden'}
          animate="visible"
          sx={styles.textBox}>
          <motion.div variants={fadeUp} data-reveal="true">
            <Text as="p" sx={styles.eyebrow}>{t('home.eyebrow')}</Text>
          </motion.div>
          <motion.div variants={fadeUp} data-reveal="true">
            <Heading as="h1" sx={styles.title}>
              {t('home.title')}
            </Heading>
          </motion.div>
          <motion.div variants={fadeUp} data-reveal="true">
            <Text as="p" sx={styles.description}>
              {t('home.description')}
            </Text>
          </motion.div>
          <motion.div variants={fadeUp} data-reveal="true">
            <Box sx={styles.buttons}>
              <a href={localizedPath(locale, '/contact')}>
                <Button variant="primary" sx={styles.heroBtnPrimary} aria-label={t('cta.bookConsultation')}>
                  {t('cta.bookConsultation')}
                </Button>
              </a>
              <a href="https://wa.me/85253968435" target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" sx={styles.heroBtnOutline}>
                  <FaWhatsapp /> {t('cta.chatWhatsapp')}
                </Button>
              </a>
            </Box>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    position: 'relative',
    pt: [120, null, 140, 160],
    pb: [40, null, 60],
    overflow: 'hidden',
    backgroundColor: '#fff',
    '::before, ::after': {
      content: '""',
      position: 'absolute',
      borderRadius: '50%',
      filter: 'blur(90px)',
      pointerEvents: 'none',
    },
    '::before': {
      width: ['260px', null, '420px'],
      height: ['260px', null, '420px'],
      top: ['60px', null, '80px'],
      left: '-160px',
      backgroundColor: 'rgba(0,139,139,0.10)',
      animation: 'we2Glow 9s ease-in-out infinite',
    },
    '::after': {
      width: ['220px', null, '360px'],
      height: ['220px', null, '360px'],
      top: ['180px', null, '240px'],
      right: '-140px',
      backgroundColor: 'rgba(0,255,255,0.08)',
      animation: 'we2Glow 11s ease-in-out infinite',
    },
  },
  heroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'block',
    zIndex: 0,
  },
  heroImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background:
      'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.84) 55%, rgba(255,255,255,0.9) 100%)',
    zIndex: 0,
  },
  heroContainer: {
    position: 'relative',
    zIndex: 1,
  },
  textBox: {
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
    maxWidth: '820px',
    mx: 'auto',
  },
  eyebrow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    color: 'secondary',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    fontWeight: 'bold',
    fontSize: [1, null, 2],
    mb: 3,
    py: 2,
    px: 3,
    backgroundColor: 'rgba(0,139,139,0.08)',
    border: '1px solid rgba(0,139,139,0.18)',
    borderRadius: '30px',
    fontFamily: 'Ubuntu',
  },
  title: {
    color: 'heading',
    fontSize: ['30px', '38px', '44px', '48px', '56px'],
    lineHeight: 1.25,
    fontWeight: 700,
    letterSpacing: '-1px',
    mb: 4,
    fontFamily: 'Ubuntu',
  },
  description: {
    fontSize: [2, null, 3],
    lineHeight: 1.9,
    color: 'text',
    mb: 5,
    maxWidth: '640px',
    mx: 'auto',
    fontFamily: 'Ubuntu',
  },
  buttons: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 3,
    a: {
      cursor: 'pointer',
    },
  },
  heroBtnPrimary: {
    fontFamily: 'Ubuntu',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 24px rgba(0,139,139,0.28)',
    },
  },
  heroBtnOutline: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontFamily: 'Ubuntu',
    transition: 'transform 0.2s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
    },
  },
};
