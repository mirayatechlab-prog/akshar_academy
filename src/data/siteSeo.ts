import type { PageView } from './academyData';

export const siteOrigin = 'https://akshar-academy.in';
export const socialImage = `${siteOrigin}/assets/academy/faculty.jpg`;

export const publicPages: Record<PageView, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'Akshar Academy | Coaching Classes in Gotri, Vadodara',
    description: 'Coaching in Gotri, Vadodara for Classes 5–10 and Classes 11–12 Science. Explore GSEB and CBSE programs, weekly tests and board results at Akshar Academy.',
  },
  about: {
    path: '/about',
    title: 'About Akshar Academy | Faculty and Teaching in Vadodara',
    description: 'Meet the team at Akshar Academy in Gotri, Vadodara and learn how the academy teaches, tests and supports school students.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Akshar Academy | Admissions and Free Demo in Gotri',
    description: 'Contact Akshar Academy on Gotri Road, Vadodara. Ask about admissions, batch availability or book a free demo class.',
  },
};

export const academyStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${siteOrigin}/#academy`,
  name: 'Akshar Academy',
  url: `${siteOrigin}/`,
  image: socialImage,
  telephone: '+91 90165 46909',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '2225, Shraddha Society, Near Ambikanagar, Gotri Road',
    addressLocality: 'Vadodara',
    addressRegion: 'Gujarat',
    postalCode: '390021',
    addressCountry: 'IN',
  },
};
