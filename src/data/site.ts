/** The only place the site's name is written. Change it here to rename every page and email. */
export const siteName = 'PackYourApps';
export const supportEmail = 'support@packyourapps.com';

export const topics = [
  { id: 'question', label: 'Ask a question' },
  { id: 'feature', label: 'Feature my app' },
  { id: 'correction', label: 'Report wrong app details' },
  { id: 'other', label: 'Something else' },
] as const;

export type TopicId = (typeof topics)[number]['id'];
export const topicIds = topics.map(({ id }) => id);

/** Opens the contact form with this topic already chosen. */
export const contactUrl = (topic: TopicId) => `/contact/?topic=${topic}`;

/** Used by both the form and the server, so they always agree. */
export const limits = { name: 80, email: 200, appUrl: 300, messageMin: 10, message: 3000 } as const;
