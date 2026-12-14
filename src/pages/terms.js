import LegalPage from '../components/legal-page';
import { termsPage } from '../data/legal-pages';

export default function Terms() {
  return <LegalPage content={termsPage.en} path="/terms" />;
}
