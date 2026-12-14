import SimpleServicePage from '../../components/simple-service-page';
import { extraServices } from '../../data/extra-services';

const content = extraServices['it-staffing-outsourcing'].en;

export default function ItStaffingOutsourcingPage() {
  return <SimpleServicePage content={content} />;
}
