import TeamPage from '../../components/team-page';

export default function LocaleTeam() {
  return <TeamPage path="/team" />;
}

export async function getStaticPaths() {
  return {
    paths: [{ params: { locale: 'zh' } }, { params: { locale: 'zh-cn' } }],
    fallback: false,
  };
}

export async function getStaticProps() {
  return { props: {} };
}
