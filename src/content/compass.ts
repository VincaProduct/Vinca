/**
 * Compass call: the words on the public page (/compass), the three questions
 * and the time slots. Shared with the dashboard page and the pages edge
 * function, so it must not import anything that uses the "@/" alias.
 */

export const COMPASS_PATH = '/compass';

export const COMPASS = {
  eyebrow: 'AMFI-registered Mutual Fund Distributor · ARN-293401',
  h1: 'Talk to a real person about your retirement goal',
  text: 'A 5-minute intro call with the Vinca team. We call you around the time you choose.',
  button: 'Book a Compass call',
  buttonNote: 'No fee for this call · 3 short questions',
  stepsHeading: 'How it works',
  steps: [
    { title: 'Answer 3 short questions', text: 'So we know what matters to you before we call.' },
    { title: 'Pick a time', text: 'Monday to Saturday, from tomorrow onwards.' },
    { title: 'Talk to our team', text: 'A 5-minute intro call on your phone.' },
  ],
  topicsHeading: 'What we will talk about',
  topics: ['Your retirement goal', 'The gap in your numbers', 'Your questions on mutual funds'],
  previewsHeading: 'See what is inside your Vinca dashboard',
  previews: [
    { key: 'score', title: 'Freedom Score', text: 'See where your retirement stands, out of 100' },
    { key: 'compass', title: 'Compass', text: 'One person to talk to about your retirement goal' },
    { key: 'market', title: 'Market Pulse', text: 'See how the Nifty 50 P/E compares with its own past' },
  ] as { key: 'score' | 'compass' | 'market'; title: string; text: string }[],
  previewsNote: 'Illustrative screens. For education only.',
  paidHeading: 'How we are paid',
  paidText:
    'There is no fee for this call. Vinca is a mutual fund distributor and earns commission from fund houses on investments made through us.',
  faqsHeading: 'Questions',
  faqs: [
    { question: 'Is there a fee?', answer: 'No. We earn commission from fund houses.' },
    { question: 'Do I have to invest after the call?', answer: 'No, we will never force you to invest. Only when you feel comfortable and ready can we start your investments, aligned to your goals.' },
    { question: 'Where does it happen?', answer: 'On the phone. We call the number you give us, around the time you choose.' },
  ],
};

export type CompassAnswers = { investable_amount: string; concern: string; focus: string };

/** The answer that points to the calculator first (it never blocks a booking) */
export const BELOW_MINIMUM = 'Less than this for now';

export const COMPASS_QUESTIONS: { key: keyof CompassAnswers; question: string; options: string[] }[] = [
  {
    key: 'investable_amount',
    question: 'How much are you ready to invest?',
    options: ['₹25,000+/month via SIP', '₹10 lakh+ as a lump sum', 'Both', BELOW_MINIMUM],
  },
  {
    key: 'concern',
    question: 'What is your biggest financial concern right now?',
    options: [
      'I do not have a clear retirement plan',
      'My savings are not growing fast enough',
      'I keep postponing financial planning',
      'I want to retire early but do not know how',
    ],
  },
  {
    key: 'focus',
    question: 'What is your primary focus?',
    options: ['Planning for retirement', 'Building wealth for my family', 'Both retirement and wealth building', 'Not sure yet — I need guidance'],
  },
];

export const COMPASS_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];
