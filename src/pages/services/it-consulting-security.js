import SimpleServicePage from '../../components/simple-service-page';
import { extraServices } from '../../data/extra-services';

const content = extraServices['it-consulting-security'].en;

export default function ItConsultingSecurityPage() {
  return <SimpleServicePage content={content} />;
}
