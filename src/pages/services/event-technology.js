import SimpleServicePage from '../../components/simple-service-page';
import { extraServices } from '../../data/extra-services';

const content = extraServices['event-technology'].en;

export default function EventTechnologyPage() {
  return <SimpleServicePage content={content} />;
}
