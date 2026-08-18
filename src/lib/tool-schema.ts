interface SchemaFaq {
  question: string;
  answer: string;
}

export function buildToolSchemas({
  name,
  slug,
  description,
  faqs,
}: {
  name: string;
  slug: string;
  description: string;
  faqs: SchemaFaq[];
}) {
  const url = `https://www.cs2practice.com/tools/${slug}`;
  return {
    webApplication: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Web',
      url,
      description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isAccessibleForFree: true,
    },
    faqPage: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  };
}

