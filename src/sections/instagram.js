/** @jsx jsx */
import { jsx, Container, Box, Button } from 'theme-ui';
import SectionHeader from '../components/section-header';
import Reveal from '../components/reveal';
import { AiFillInstagram } from 'react-icons/ai';
import { useLocale } from '../locales';

export default function Instagram() {
  const { t } = useLocale();

  return (
    <section id="instagram" sx={styles.section}>
      <Container>
        <SectionHeader
          eyebrow={t('instagram.eyebrow')}
          title={t('instagram.title')}
          slogan={t('instagram.slogan')}
          icColor={true} />
        <Reveal delay={0.1}>
          <Box sx={styles.followWrap}>
            <a
              href="https://www.instagram.com/we2tech/"
              target="_blank"
              rel="noopener noreferrer">
              <Button variant="primary" sx={styles.followBtn}>
                <AiFillInstagram /> {t('instagram.follow')}
              </Button>
            </a>
          </Box>
        </Reveal>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    py: [6, null, 8],
    scrollMarginTop: '70px',
    backgroundColor: 'background_secondary',
  },
  followWrap: {
    textAlign: 'center',
    mt: [4, null, 5],
  },
  followBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontFamily: 'Ubuntu',
    svg: {
      fontSize: 3,
    },
  },
};
