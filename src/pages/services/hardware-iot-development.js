import SimpleServicePage from '../../components/simple-service-page';
import { extraServices } from '../../data/extra-services';

const content = extraServices['hardware-iot-development'].en;

export default function HardwareIotDevelopmentPage() {
  return <SimpleServicePage content={content} />;
}
