import CompanyPage from '../components/company-page';
import { aboutPage } from '../data/company-pages';

export default function About() {
  return <CompanyPage content={aboutPage.en} path="/about" crumb="About" />;
}
