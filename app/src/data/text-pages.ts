// Auftrag 019 – Priorität A: text pages (T-TEXT, P-040…P-042). These are project-related
// DEMONSTRATION content, labelled as such at the top of each page. They name no operator, create no
// legal relationship and promise nothing; they only state verifiable facts about this local build
// (storage keys, no cookies, no external requests – asserted by the automated tests).
import { CONSENT_STORAGE_KEY } from '../scripts/consent-model.ts';

export interface TextPage {
  route: string;
  label: string;
  summary: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  sections: readonly { heading: string; paragraphs: readonly string[]; list?: readonly string[] }[];
}

export const TEXT_PAGE_NOTICE =
  'Demonstration content for the Project Mirror reconstruction study. This is not a legal document of any operator or service; it names no operator and creates no rights or obligations. It only describes how this local build behaves.';

export const textPages: readonly TextPage[] = [
  {
    route: '/privacy',
    label: 'Privacy',
    summary: 'What this local build stores in your browser, and what it does not.',
    title: 'Privacy (demonstration)',
    description:
      'Demonstration page: what the Project Mirror reconstruction stores in your browser. No cookies, no analytics, no external requests.',
    heading: 'Privacy',
    intro:
      'Project Mirror runs as static pages. It has no server-side code, no accounts and no forms that send data anywhere.',
    sections: [
      {
        heading: 'What is stored in your browser',
        paragraphs: ['Two entries in the browser’s local storage, and only after you act:'],
        list: [
          '“theme” – light, dark or system, after you use the theme switch.',
          `“${CONSENT_STORAGE_KEY}” – your answer to the notice at the bottom, after you choose Decline or Accept.`,
        ],
      },
      {
        heading: 'What is not used',
        paragraphs: [
          'No cookies, no analytics, no advertising and no tracking pixels. Fonts, icons and illustrations are served with the pages; the pages make no requests to other hosts.',
          'The automated tests of the reconstruction check every page for requests to other hosts and fail if one occurs.',
        ],
      },
      {
        heading: 'Removing the stored entries',
        paragraphs: [
          'Clear the site data for this address in your browser settings. Both entries are removed; the pages then behave like a first visit.',
        ],
      },
      {
        heading: 'If these pages were published',
        paragraphs: [
          'A published copy would need a privacy policy written for its real operator and hosting. This page is not that policy. [PLATZHALTER]',
        ],
      },
    ],
  },
  {
    route: '/terms',
    label: 'Terms',
    summary: 'What this demonstration is, and that it offers no service.',
    title: 'Terms (demonstration)',
    description:
      'Demonstration page: Project Mirror is a reconstruction study. It offers no service, takes no orders and accepts no payments.',
    heading: 'Terms',
    intro:
      'Project Mirror is an independent reconstruction study of a public website, built with original text, illustrations and synthetic data.',
    sections: [
      {
        heading: 'No service is offered',
        paragraphs: [
          'The product described on these pages is fictional. Nothing can be bought, ordered, subscribed to or downloaded. Plans and prices are synthetic examples.',
        ],
      },
      {
        heading: 'Synthetic content',
        paragraphs: [
          'People, teams, quotes, reviews, releases and numbers are invented for the demonstration. Any resemblance to real persons or organisations is unintended.',
        ],
      },
      {
        heading: 'Interactive demos',
        paragraphs: [
          'The product demos run entirely in your browser with fixed sample data. They do not store or send what you click.',
        ],
      },
      {
        heading: 'If these pages were published',
        paragraphs: [
          'A published copy would need terms written for its real operator. This page is not such terms. [PLATZHALTER]',
        ],
      },
    ],
  },
  {
    route: '/telemetry',
    label: 'Telemetry',
    summary: 'This reconstruction sends no telemetry.',
    title: 'Telemetry (demonstration)',
    description:
      'Demonstration page: the Project Mirror reconstruction sends no telemetry, usage statistics, error reports or update checks.',
    heading: 'Telemetry',
    intro: 'This reconstruction collects and sends no telemetry.',
    sections: [
      {
        heading: 'Nothing is reported',
        paragraphs: ['The pages contain no code that reports anything:'],
        list: [
          'no usage statistics or page counters',
          'no error or crash reports',
          'no update or licence checks',
          'no performance beacons',
        ],
      },
      {
        heading: 'How to check',
        paragraphs: [
          'Open the network panel of your browser’s developer tools and browse the pages: every request goes to the address the pages are served from. The automated tests assert the same for every page.',
        ],
      },
      {
        heading: 'The fictional product',
        paragraphs: [
          'The reference product documents an opt-out usage telemetry for self-hosted installations. The reconstruction does not implement it and does not imitate it.',
        ],
      },
    ],
  },
];
