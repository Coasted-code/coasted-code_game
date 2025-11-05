import { Metadata } from 'next'

export const siteConfig = {
  name: 'Coasted Code',
  title: 'Coasted Code – #1 AI School in Ghana for Kids | Coding & Robotics Education',
  description: 'Ghana\'s leading AI, robotics & coding school for kids aged 6-17. First AI school in Ghana offering live online classes, in-person labs, and cutting-edge technology education. Enroll your child today!',
  url: process.env.SITE_URL || 'https://coastedcode.com',
  ogImage: '/og-image.png',
  links: {
    twitter: 'https://twitter.com/coastedcode',
    github: 'https://github.com/Kwame-Minta2021/coasted',
  },
  keywords: [
    // Primary Ghana AI School Keywords
    'AI school Ghana',
    'first AI school Ghana',
    'AI school for kids Ghana',
    'artificial intelligence school Ghana',
    'AI education Ghana',
    'AI school Accra',
    'AI school Kumasi',
    'AI school Tema',
    
    // Coding School Keywords
    'coding school Ghana',
    'programming school Ghana',
    'coding for kids Ghana',
    'programming for kids Ghana',
    'coding classes Ghana',
    'programming classes Ghana',
    'coding bootcamp Ghana',
    'coding school Accra',
    'coding school Kumasi',
    
    // Robotics Keywords
    'robotics school Ghana',
    'robotics for kids Ghana',
    'robotics classes Ghana',
    'robotics education Ghana',
    'robotics school Accra',
    
    // STEM Education Keywords
    'STEM education Ghana',
    'STEM school Ghana',
    'STEM for kids Ghana',
    'science technology engineering math Ghana',
    'STEM classes Ghana',
    'STEM school Accra',
    
    // Age-Specific Keywords
    'coding for kids 6-9 Ghana',
    'coding for kids 10-13 Ghana',
    'coding for kids 14-17 Ghana',
    'programming for children Ghana',
    'tech education kids Ghana',
    'computer science kids Ghana',
    
    // Location-Specific Keywords
    'best coding school Ghana',
    'top AI school Ghana',
    'leading tech school Ghana',
    'premier coding school Ghana',
    'number 1 AI school Ghana',
    'best programming school Ghana',
    
    // Online Education Keywords
    'online coding classes Ghana',
    'online programming classes Ghana',
    'online AI classes Ghana',
    'virtual coding school Ghana',
    'remote programming classes Ghana',
    
    // Technology Keywords
    'technology education Ghana',
    'digital literacy Ghana',
    'computer programming Ghana',
    'software development kids Ghana',
    'web development kids Ghana',
    'mobile app development kids Ghana',
    'game development kids Ghana',
    
    // Educational Keywords
    'youth programming Ghana',
    'coding curriculum Ghana',
    'tech skills for kids Ghana',
    'future skills Ghana',
    '21st century skills Ghana',
    'digital skills Ghana',
    'coding certificate Ghana',
    'programming certificate Ghana'
  ],
  authors: [
    {
      name: 'Coasted Code Team',
      url: 'https://coastedcode.com/team',
    },
  ],
  creator: 'Coasted Code',
  publisher: 'Coasted Code',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export function generateMetadata({
  title,
  description,
  keywords = [],
  image,
  url,
  type = 'website',
}: {
  title?: string
  description?: string
  keywords?: string[]
  image?: string
  url?: string
  type?: 'website' | 'article' | 'profile'
}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.title
  const fullDescription = description || siteConfig.description
  const fullImage = image || siteConfig.ogImage
  const fullUrl = url ? `${siteConfig.url}${url}` : siteConfig.url
  const allKeywords = [...siteConfig.keywords, ...keywords]

  return {
    title: fullTitle,
    description: fullDescription,
    keywords: allKeywords,
    authors: siteConfig.authors,
    creator: siteConfig.creator,
    publisher: siteConfig.publisher,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      type,
      locale: 'en_US',
      url: fullUrl,
      title: fullTitle,
      description: fullDescription,
      siteName: siteConfig.name,
      images: [
        {
          url: fullImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: fullDescription,
      images: [fullImage],
      creator: '@coastedcode',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      yahoo: process.env.YAHOO_VERIFICATION,
    },
  }
}

export function generateStructuredData({
  type,
  data,
}: {
  type: 'Organization' | 'EducationalOrganization' | 'Course' | 'WebSite' | 'BreadcrumbList'
  data: any
}) {
  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': type,
  }

  switch (type) {
    case 'Organization':
      return {
        ...baseStructuredData,
        name: siteConfig.name,
        description: siteConfig.description,
        url: siteConfig.url,
        logo: `${siteConfig.url}/logo1.png`,
        sameAs: [
          siteConfig.links.twitter,
          siteConfig.links.github,
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+233-XXX-XXXX',
          contactType: 'customer service',
          areaServed: 'GH',
          availableLanguage: 'English',
        },
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'GH',
          addressLocality: 'Accra',
        },
      }

    case 'EducationalOrganization':
      return {
        ...baseStructuredData,
        name: siteConfig.name,
        description: siteConfig.description,
        url: siteConfig.url,
        logo: `${siteConfig.url}/logo1.png`,
        educationalCredentialAwarded: 'Certificate of Completion',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'GH',
          addressLocality: 'Accra',
          addressRegion: 'Greater Accra',
          postalCode: '00233',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+233-XXX-XXXX',
          contactType: 'customer service',
          areaServed: 'GH',
          availableLanguage: ['English'],
        },
        foundingDate: '2024',
        founder: {
          '@type': 'Person',
          name: 'Coasted Code Team',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'AI, Robotics & Coding Courses for Kids in Ghana',
          itemListElement: [
            {
              '@type': 'Course',
              name: 'Ages 6-9: Creative Coding & AI Basics',
              description: 'Introduction to coding and AI concepts through creative projects for young learners in Ghana',
              provider: {
                '@type': 'Organization',
                name: siteConfig.name,
              },
              courseMode: 'online',
              educationalLevel: 'beginner',
              teaches: ['Scratch Programming', 'AI Basics', 'Creative Problem Solving'],
              timeRequired: 'P3M',
              offers: {
                '@type': 'Offer',
                price: '800',
                priceCurrency: 'GHS',
                availability: 'https://schema.org/InStock',
              },
            },
            {
              '@type': 'Course',
              name: 'Ages 10-13: Advanced Programming & Robotics',
              description: 'Intermediate programming concepts, robotics, and AI applications for middle school students',
              provider: {
                '@type': 'Organization',
                name: siteConfig.name,
              },
              courseMode: 'online',
              educationalLevel: 'intermediate',
              teaches: ['Python Programming', 'Robotics', 'Web Development', 'AI Applications'],
              timeRequired: 'P6M',
              offers: {
                '@type': 'Offer',
                price: '1200',
                priceCurrency: 'GHS',
                availability: 'https://schema.org/InStock',
              },
            },
            {
              '@type': 'Course',
              name: 'Ages 14-17: Professional AI & Software Development',
              description: 'Advanced AI, machine learning, and professional software development for high school students',
              provider: {
                '@type': 'Organization',
                name: siteConfig.name,
              },
              courseMode: 'online',
              educationalLevel: 'advanced',
              teaches: ['Machine Learning', 'Advanced Programming', 'Software Engineering', 'AI Ethics'],
              timeRequired: 'P12M',
              offers: {
                '@type': 'Offer',
                price: '1800',
                priceCurrency: 'GHS',
                availability: 'https://schema.org/InStock',
              },
            },
          ],
        },
        sameAs: [
          siteConfig.links.twitter,
          siteConfig.links.github,
        ],
        areaServed: {
          '@type': 'Country',
          name: 'Ghana',
        },
        serviceType: 'Educational Services',
        slogan: 'Ghana\'s First AI School for Kids',
      }

    case 'Course':
      return {
        ...baseStructuredData,
        name: data.name,
        description: data.description,
        provider: {
          '@type': 'EducationalOrganization',
          name: siteConfig.name,
          url: siteConfig.url,
        },
        courseMode: 'online',
        educationalLevel: data.ageGroup,
        teaches: data.skills,
        timeRequired: data.duration,
        offers: {
          '@type': 'Offer',
          price: data.price,
          priceCurrency: 'GHS',
          availability: 'https://schema.org/InStock',
        },
      }

    case 'WebSite':
      return {
        ...baseStructuredData,
        name: siteConfig.name,
        description: siteConfig.description,
        url: siteConfig.url,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      }

    case 'BreadcrumbList':
      return {
        ...baseStructuredData,
        itemListElement: data.items.map((item: any, index: number) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      }

    default:
      return baseStructuredData
  }
}

