import CompanyPage from '../components/company-page';
import { careersPage } from '../data/company-pages';

export default function Careers() {
  return <CompanyPage content={careersPage.en} path="/careers" crumb="Careers" />;
}
