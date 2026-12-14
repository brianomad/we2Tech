import React from 'react';
import {
  FaThLarge,
  FaMobileAlt,
  FaGlobe,
  FaPenNib,
  FaServer,
  FaTools,
  FaMicrochip,
  FaCalendarAlt,
  FaShieldAlt,
  FaUsers,
} from 'react-icons/fa';

const SERVICE_ICONS = {
  all: FaThLarge,
  'mobile-app-development': FaMobileAlt,
  'web-app-development': FaGlobe,
  'ui-ux-design': FaPenNib,
  'server-deployment': FaServer,
  'maintenance-support': FaTools,
  'hardware-iot-development': FaMicrochip,
  'event-technology': FaCalendarAlt,
  'it-consulting-security': FaShieldAlt,
  'it-staffing-outsourcing': FaUsers,
};

export function ServiceIcon({ slug, size = 14 }) {
  const Icon = SERVICE_ICONS[slug] || FaThLarge;
  return <Icon size={size} aria-hidden="true" focusable="false" />;
}

export default SERVICE_ICONS;
