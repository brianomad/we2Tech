export const industries = {
  fintech: {
    slug: 'fintech',
    name: 'Fintech',
    seo: {
      path: '/industries/fintech',
      title: 'Fintech App & Platform Development | we2Tech',
      description:
        'Secure fintech software development: payments, wallets, dashboards and compliance-aware workflows for financial products.',
    },
    hero: {
      eyebrow: 'Fintech',
      title: 'Financial products built for trust and auditability',
      slogan:
        'Payments, wallets, dashboards and internal tools with the security and traceability financial products demand.',
    },
    intro:
      'Fintech work is judged on correctness. We design transaction flows, permissions and audit trails first, then build the experience around them.',
    challenges: {
      title: 'What we solve',
      items: [
        'Payment and payout flows with clear reconciliation',
        'KYC and onboarding workflows with document capture',
        'Role-based access and approval chains',
        'Dashboards and reporting for operations and compliance',
      ],
    },
    approach: {
      title: 'How we work',
      text: 'We start with the money flow and the failure cases, write them down, and build in small verifiable steps with testable audit trails.',
    },
    faq: [
      {
        q: 'Can you integrate with payment providers?',
        a: 'Yes — Stripe, Adyen, FPS and local wallets can be integrated depending on your licence and risk model.',
      },
      {
        q: 'Do you work with regulated teams?',
        a: 'We work alongside your compliance and risk stakeholders and design for the controls they require.',
      },
    ],
    cta: {
      title: 'Building a financial product?',
      text: 'Tell us about the flow you need to support and the controls around it.',
    },
  },
  healthcare: {
    slug: 'healthcare',
    name: 'Healthcare',
    seo: {
      path: '/industries/healthcare',
      title: 'Healthcare Software & App Development | we2Tech',
      description:
        'Patient-facing apps, clinic portals and scheduling systems designed for privacy, reliability and clinical workflows.',
    },
    hero: {
      eyebrow: 'Healthcare',
      title: 'Software that fits clinical workflows',
      slogan:
        'Appointments, records and patient communication built around how clinics actually run.',
    },
    intro:
      'Healthcare software has to be simple for staff under time pressure, and careful with personal data. We design for both.',
    challenges: {
      title: 'What we solve',
      items: [
        'Appointment booking and reminders',
        'Patient portals and secure messaging',
        'Clinic operations and scheduling dashboards',
        'Access controls and audit logging for sensitive records',
      ],
    },
    approach: {
      title: 'How we work',
      text: 'We shadow the real workflow, map who can see what, and keep clinical staff in the design loop from the first prototype.',
    },
    faq: [
      {
        q: 'Is patient data handled securely?',
        a: 'Yes — we design around least-privilege access, encryption in transit and at rest, and audit logs.',
      },
      {
        q: 'Do you integrate with existing systems?',
        a: 'We can integrate with APIs exposed by existing practice management or EHR systems.',
      },
    ],
    cta: {
      title: 'Working on a clinic or health product?',
      text: 'Share the workflow and the data rules; we will suggest a safe, practical scope.',
    },
  },
  logistics: {
    slug: 'logistics',
    name: 'Logistics & Fleet',
    seo: {
      path: '/industries/logistics',
      title: 'Logistics & Fleet Software Development | we2Tech',
      description:
        'Dispatch, tracking, driver apps and operations dashboards for logistics, delivery and field-service teams.',
    },
    hero: {
      eyebrow: 'Logistics & Fleet',
      title: 'Operations software for moving things reliably',
      slogan:
        'Dispatch, driver apps, proof of delivery and live dashboards that keep fleets coordinated.',
    },
    intro:
      'Logistics software fails when the field app is hard to use or the operations view is out of date. We build both sides together.',
    challenges: {
      title: 'What we solve',
      items: [
        'Dispatch and route assignment',
        'Driver apps with offline-tolerant workflows',
        'Proof of delivery, photos and e-signatures',
        'Live operations dashboards and exception alerts',
      ],
    },
    approach: {
      title: 'How we work',
      text: 'We start from a day in the field and a day in the control room, then design the data flow between them.',
    },
    faq: [
      {
        q: 'Does the driver app work offline?',
        a: 'We design mobile flows to queue actions locally and sync when a connection returns.',
      },
      {
        q: 'Can you integrate with existing TMS or ERP?',
        a: 'Yes, where those systems provide APIs or import/export paths.',
      },
    ],
    cta: {
      title: 'Running a fleet or delivery operation?',
      text: 'Tell us where coordination breaks down today and we will map the fix.',
    },
  },
  retail: {
    slug: 'retail',
    name: 'Retail & F&B',
    seo: {
      path: '/industries/retail',
      title: 'Retail & F&B Software Development | we2Tech',
      description:
        'E-commerce, ordering, loyalty and store operations software for retail and food & beverage businesses.',
    },
    hero: {
      eyebrow: 'Retail & F&B',
      title: 'Software that connects stores, kitchen and customers',
      slogan:
        'Ordering, loyalty, inventory and store dashboards built for real daily operations.',
    },
    intro:
      'Retail and F&B teams need software that works during a rush. We build ordering, membership and store tools that stay simple under pressure.',
    challenges: {
      title: 'What we solve',
      items: [
        'Ordering and delivery workflows',
        'Loyalty, membership and promotions',
        'Inventory and store stock visibility',
        'Staff and store operations dashboards',
      ],
    },
    approach: {
      title: 'How we work',
      text: 'We map the busiest hour of the day first and design for it, then layer in reporting and back-office features.',
    },
    faq: [
      {
        q: 'Can you integrate POS and payment systems?',
        a: 'We integrate with providers that expose APIs, including common payment gateways and POS systems.',
      },
      {
        q: 'Do you build for multiple locations?',
        a: 'Yes — multi-store inventory, permissions and reporting are supported.',
      },
    ],
    cta: {
      title: 'Running stores, restaurants or an online shop?',
      text: 'Tell us what slows down your busiest hour and we will suggest a scope.',
    },
  },
};

export const INDUSTRY_SLUGS = Object.keys(industries);

export default industries;
