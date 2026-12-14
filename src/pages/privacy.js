import LegalPage from '../components/legal-page';
import { privacyPage } from '../data/legal-pages';

export default function Privacy() {
  return <LegalPage content={privacyPage.en} path="/privacy" />;
}
