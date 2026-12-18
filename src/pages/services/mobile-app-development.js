import ServicePage from '../../components/service-page';
import BannerImg from 'assets/we2Tech/mobileAppDevelopment.webp';
import {
  FaMobileAlt,
  FaApple,
  FaAndroid,
  FaReact,
  FaPlug,
  FaStore,
} from 'react-icons/fa';

const content = {
  seo: {
    title: 'Mobile App Development Hong Kong | we2Tech',
    description:
      'Custom iOS, Android and cross-platform mobile app development in Hong Kong. React Native, Flutter, Swift, Kotlin — from MVP to launch and beyond.',
    keywords:
      'mobile app development Hong Kong, iOS development, Android development, React Native, Flutter, mobile application',
    path: '/services/mobile-app-development',
  },
  hero: {
    eyebrow: 'Mobile App Development',
    title: 'Mobile apps built for your users and your operations',
    slogan:
      'We design and build custom iOS, Android and cross-platform applications for customers, members, field teams and internal operations — from idea to app store launch and long-term support.',
    image: BannerImg,
    background: BannerImg,
    showBookButton: false,
  },
  features: {
    title: 'What we build',
    slogan: 'Every app is shaped around the workflow it must support, not just the screens it shows.',
    items: [
      {
        icon: <FaMobileAlt />,
        title: 'Custom mobile apps',
        text:
          'Bespoke iOS, Android and cross-platform applications for customers, members, staff and field teams.',
      },
      {
        icon: <FaApple />,
        title: 'Native iOS & Android',
        text:
          'Swift, Kotlin and native development for apps that need deep platform performance and device features.',
      },
      {
        icon: <FaReact />,
        title: 'Cross-platform apps',
        text:
          'React Native and Flutter builds that deliver one product across iOS and Android with a shared codebase.',
      },
      {
        icon: <FaPlug />,
        title: 'Integrations',
        text:
          'Connect your app with payments, maps, social login, CRM, backend systems and external APIs.',
      },
      {
        icon: <FaStore />,
        title: 'Launch & store release',
        text:
          'App store submission, release checks, analytics setup and monitoring so launch day goes smoothly.',
      },
      {
        icon: <FaAndroid />,
        title: 'Operational & IoT apps',
        text:
          'Attendance, booking, visitor flows, logistics and smart-device connected experiences for real operations.',
      },
    ],
  },
  points: {
    title: 'Why build with we2Tech',
    slogan: 'A well-built app becomes a measurable channel for your business.',
    items: [
      'Give customers and members a direct digital channel',
      'Streamline workflows that depend on manual coordination',
      'Launch new services without relying on email and spreadsheets',
      'Capture real-time data for reporting and decisions',
      'Connect the app to cloud systems, payments and other platforms',
      'Enhance brand image and customer stickiness',
    ],
  },
  modules: {
    title: 'Common modules',
    slogan: 'Reusable building blocks help shorten delivery time while keeping your system tailored to you.',
    items: [
      'Users',
      'Roles & Permissions',
      'Notifications',
      'Membership',
      'Booking',
      'Order & Payment',
      'Rewards & Points',
      'Content',
      'Admin Panel',
      'Reports & Logs',
      'Analytics',
      'Third-party APIs',
    ],
  },
  process: {
    title: 'Our development process',
    slogan: 'A clear delivery cycle keeps requirements, design, development, testing and launch connected.',
    items: [
      {
        title: 'Discover',
        text: 'Understand your business goals, users, workflows and technical constraints.',
      },
      {
        title: 'Define',
        text: 'Turn requirements into scope, user journeys, system logic and delivery milestones.',
      },
      {
        title: 'Design',
        text: 'Create UX flow, UI direction, wireframes and clickable mock-ups for your review.',
      },
      {
        title: 'Build',
        text: 'Develop the app, admin panel, APIs and integrations in structured iterations.',
      },
      {
        title: 'Test',
        text: 'Run QA, UAT, debugging, device checks and integration validation.',
      },
      {
        title: 'Launch',
        text: 'Prepare production deployment, store submission, analytics and monitoring.',
      },
      {
        title: 'Improve',
        text: 'Review real usage, fix issues, enhance features and plan the next phase.',
      },
    ],
  },
  directAnswers: [
    {
      q: 'What is included in a mobile app project?',
      a: 'Discovery, UI/UX design, development, testing, app store submission and post-launch support planning.',
    },
    {
      q: 'Who is it for?',
      a: 'Businesses that need customer apps, member portals, booking, payment, loyalty or operational mobile tools.',
    },
    {
      q: 'How does a project usually start?',
      a: 'Discovery and requirements mapping -> UX and system flow design -> development -> UAT, launch, analytics and support.',
    },
  ],
  faq: [
    {
      q: 'How much does it cost to build a mobile app in Hong Kong?',
      a: 'Cost depends on scope, platforms (iOS, Android or cross-platform), integrations and backend complexity. A focused MVP is usually much smaller than a full operational platform. We provide an itemised quote after a short discovery call.',
    },
    {
      q: 'Should I build native or cross-platform?',
      a: 'We recommend native (Swift/Kotlin) when you need deep device performance or platform-specific features. For most business apps, React Native or Flutter delivers iOS and Android from one codebase with lower cost and faster delivery.',
    },
    {
      q: 'Do you handle App Store and Google Play submission?',
      a: 'Yes. We prepare store assets, configure signing, handle submission and review feedback, and set up analytics and crash monitoring before launch.',
    },
    {
      q: 'Can the app connect to our existing systems?',
      a: 'Yes. We integrate mobile apps with payment gateways, CRM, ERP, booking systems, IoT devices and custom APIs so the app fits your existing workflow.',
    },
    {
      q: 'Do you provide support after launch?',
      a: 'Yes. We offer maintenance plans covering monitoring, bug fixes, OS updates, security patches and feature improvements after the app goes live.',
    },
  ],
  cta: {
    title: 'Have a mobile app idea? Let\'s build it together.',
    text: 'Tell us about your app, users and business stage. We will help define the useful first version and the system it should grow into.',
  },
};

export default function MobileAppDevelopment() {
  return <ServicePage content={content} />;
}
