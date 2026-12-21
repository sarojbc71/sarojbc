/** schema.org FAQPage node for a list of [question, answer] pairs. */
export const faqPage = (url: string, items: string[][]) => ({
  "@type": "FAQPage",
  "@id": url + "#faq",
  url,
  mainEntity: items.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});
