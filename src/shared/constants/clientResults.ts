/* Results clients reported back after changes Grant made. Shared without names; they can't be
   independently confirmed, so the site always labels them client-reported, never guaranteed. */
export type ClientResult = { label: string; stat: string; short: string; context: string; text: string };

export const CLIENT_RESULTS: ClientResult[] = [
  {
    label: 'Buyers get it',
    stat: '+14%',
    short: 'primary CTA clicks',
    context: 'Clearer main message and next step',
    text: 'more primary CTA clicks after the main message and next step became easier to understand.',
  },
  {
    label: 'Proof that lands',
    stat: '+11%',
    short: 'qualified inquiries',
    context: 'Proof placed closer to the buying decision',
    text: 'more qualified inquiries after proof, claims, and credibility cues moved closer to the decision point.',
  },
  {
    label: 'Smoother path',
    stat: '−16%',
    short: 'drop-off',
    context: 'A smoother path from first impression to action',
    text: 'drop-off after the path from first impression to next action became smoother.',
  },
  {
    label: 'AI people use',
    stat: '+18%',
    short: 'AI-assisted task completion',
    context: 'Clearer outputs, sources, and next steps',
    text: 'AI-assisted task completion after outputs, sources, and next steps became easier to understand.',
  },
];

export const CLIENT_RESULTS_NOTE =
  'Client-reported examples of outcomes, not guarantees. Yours could be lower or higher: actual results depend on the audience, offer, traffic, baseline experience, implementation quality, and how success is measured.';
