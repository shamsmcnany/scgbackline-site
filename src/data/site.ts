// Business facts used across the site. Edit here, not in page files.
export const SITE = {
  name: 'SCG Backline Rentals',
  legalName: 'SHAMS Creative Group dba SCG Backline',
  url: 'https://scgbackline.com',
  phone: '629-215-4151',
  phoneHref: '+16292154151',
  email: 'team@withshams.com',
  instagram: 'https://www.instagram.com/scg_rentals/',
  city: 'Nashville',
  region: 'TN',
  pickup: 'West Nashville',
  serviceArea: 'Middle Tennessee',
  // Booqable store script (public). Loads the date picker, product buttons, cart and checkout.
  booqableScript: 'https://02072aa7-fbdd-481d-8a0b-7007089206b0.assets.booqable.com/v2/booqable.js',
  // Carried over from the old site so analytics history continues.
  googleTagIds: ['G-DWYXD64HKE', 'AW-18204540133'],
} as const;

export type CollectionId = 'dj-equipment' | 'pro-audio' | 'lighting-and-effects' | 'accessories';

export const COLLECTIONS: Record<CollectionId | 'all', { name: string; title: string; metaDescription: string; intro: string }> = {
  'dj-equipment': {
    name: 'DJ Equipment',
    title: 'DJ Equipment | SCG Backline Rentals',
    metaDescription: 'Rent Pioneer CDJ-3000s, DJM-A9 and DJM-V10 mixers, XDJ all-in-ones and turntables in Nashville. Pickup in West Nashville or delivery across Middle Tennessee.',
    intro: 'Club-standard Pioneer DJ gear, from single CDJ-3000s to full four-deck booths, plus all-in-one systems and controllers.',
  },
  'pro-audio': {
    name: 'Pro Audio',
    title: 'Pro Audio | SCG Backline Rentals',
    metaDescription: 'Rent PA speakers, subwoofers, wireless mics and mixers in Nashville: JBL EON, QSC K8, Electro-Voice Evolve and ELX. Pickup or delivery across Middle Tennessee.',
    intro: 'Powered speakers, subs, microphones and mixers for speeches, receptions, parties and DJ sets.',
  },
  'lighting-and-effects': {
    name: 'Lighting & Effects',
    title: 'Lighting & Effects | SCG Backline Rentals',
    metaDescription: 'Rent a 3W RGB laser and a haze machine in Nashville to add beams and atmosphere to DJ sets, parties and stages. Pickup or delivery from SCG Backline.',
    intro: 'Lasers and haze to make a booth or dance floor look like a show.',
  },
  accessories: {
    name: 'Accessories',
    title: 'Accessories | SCG Backline Rentals',
    metaDescription: 'Rent DJ tables, speaker stands, XLR and 1/4" cables in Nashville to round out your setup. Pickup in West Nashville or delivery across Middle Tennessee.',
    intro: 'Tables, stands and cables to finish your setup.',
  },
  all: {
    name: 'All products',
    title: 'All products | SCG Backline Rentals',
    metaDescription: 'Every DJ, PA, lighting and accessory rental from SCG Backline in Nashville, from Pioneer CDJ-3000 bundles to speakers, mics and cables.',
    intro: 'Every rental we carry, in one place.',
  },
};

export type EventId = 'wedding' | 'dj-event' | 'party' | 'corporate-event';

export interface EventPage {
  name: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  cta: string;
  parts: { name: string; text: string; products: string[] }[];
  faqs: { q: string; a: string }[];
}

const deliveryFaq = {
  q: 'Can you deliver and set up?',
  a: 'Yes. Delivery, setup and teardown are available across the greater Middle Tennessee area for an added charge based on distance and setup. Most renters pick up and set up themselves to save.',
};
const cancelFaq = {
  q: 'What if plans change?',
  a: 'Cancel at least 48 hours before pickup for a full refund. Cancellations within 48 hours may have a partial fee, and no-shows are non-refundable.',
};
const cablesFaq = {
  q: 'Are cables included?',
  a: 'Yes. Every rental comes with power and audio cables, plus Ethernet (Pro DJ Link) for Pioneer gear. Adapters, stands and cases can be added on request.',
};

// Shop-by-event pages are hidden until they are reworked. Set to true to bring them back.
export const SHOW_EVENTS = false;

export const EVENTS: Record<EventId, EventPage> = {
  wedding: {
    name: 'Wedding',
    title: 'Wedding Sound & DJ Equipment Rentals in Nashville | SCG Backline',
    metaDescription: 'Wedding sound rentals in Nashville: wireless mics for vows and toasts, PA for dinner, and DJ gear for the dance floor. Delivery and setup available.',
    h1: 'Wedding sound and DJ rentals in Nashville',
    intro: 'Mics for the vows, PA for dinner and a DJ setup for the dance floor, from one local rental. Pick up in West Nashville, or we deliver and set up at your venue across Middle Tennessee.',
    cta: 'Text us about your wedding',
    parts: [
      { name: 'Ceremony', text: 'Wireless mics so the officiant and vows carry, and a column speaker that sets up quietly before guests arrive.', products: ['phoenix-pro-2-channel-wireless-mic-package', 'evolve-50m-portable-speaker-system'] },
      { name: 'Toasts and dinner', text: 'Clear speeches and background music for the reception room, without the volume of a dance floor.', products: ['jbl-eon710-pair', 'shure-sm58-microphone'] },
      { name: 'Dance floor', text: 'A DJ system, low end from a sub, and lasers and haze if your venue allows them.', products: ['pioneer-xdj-rx3', 'electro-voice-elx-200', 'shehds-3w-ilda-laser', 'rockville-rockhaze-700-hazer'] },
    ],
    faqs: [deliveryFaq, cancelFaq, cablesFaq],
  },
  'dj-event': {
    name: 'DJ Event',
    title: 'DJ Event Equipment Rentals in Nashville: CDJ-3000 & DJM-A9 | SCG Backline',
    metaDescription: 'Rider-standard DJ booth rentals in Nashville: CDJ-3000 bundles with DJM-A9 or DJM-V10 mixers, booth monitors, lasers and haze. Pickup or delivery.',
    h1: 'DJ event equipment rentals in Nashville',
    intro: 'The rider-standard Pioneer booth, ready to play: CDJ-3000s with a DJM-A9 or DJM-V10, linked with Pro DJ Link. Add booth monitors, a table, lasers and haze.',
    cta: 'Text us your rider',
    parts: [
      { name: 'The booth', text: 'Two or four CDJ-3000s with the mixer your rider calls for, linked and tested before pickup.', products: ['pioneer-cdj-3000-djm-a9-bundle', 'pioneer-cdj-3000-x4-djm-a9-bundle', 'pioneer-cdj-3000-djm-v10-bundle'] },
      { name: 'Booth extras', text: 'Monitors so the DJ hears the mix, and a table when the venue has no booth.', products: ['m-audio-bx8', 'liquid-stands-dj-table', 'pioneer-xdj-az'] },
      { name: 'Atmosphere', text: 'Beams and haze to turn a room into a show.', products: ['shehds-3w-ilda-laser', 'rockville-rockhaze-700-hazer'] },
    ],
    faqs: [
      { q: 'Can I rent just one piece?', a: 'Yes. Every item rents on its own, or bundle a booth for a discounted rate. The Pro DJ Bundle is two CDJ-3000s and a DJM-A9, the setup on top artist riders.' },
      cablesFaq,
      { q: 'Is there support during the show?', a: 'For most rentals we provide phone and text support during your event window. On-site technical help can be booked ahead for larger setups or performances.' },
    ],
  },
  party: {
    name: 'Party',
    title: 'Party Speaker & DJ Equipment Rentals in Nashville | SCG Backline',
    metaDescription: 'Party rentals in Nashville: all-in-one DJ systems, speaker pairs, subwoofers, lasers and haze for house parties, backyards and birthdays. Pickup or delivery.',
    h1: 'Party speaker and DJ rentals in Nashville',
    intro: 'An easy DJ system, speakers that fill the room and a little atmosphere. Pick up in West Nashville and be set up in minutes, or have us bring it.',
    cta: 'Text us about your party',
    parts: [
      { name: 'DJ setup', text: 'All-in-one systems and controllers that are simple to set up and play.', products: ['pioneer-xdj-rx3', 'pioneer-ddj-flx4', '6-standard-dj-tabe'] },
      { name: 'Sound', text: 'A speaker pair for the room, plus a sub when you want the floor to move.', products: ['jbl-eon710-pair', 'electro-voice-elx-200', 'evolve-50m-portable-speaker-system'] },
      { name: 'Lights', text: 'A laser and a hazer to make the room feel like a club.', products: ['shehds-3w-ilda-laser', 'rockville-rockhaze-700-hazer'] },
    ],
    faqs: [deliveryFaq, cancelFaq, cablesFaq],
  },
  'corporate-event': {
    name: 'Corporate Event',
    title: 'Corporate Event Audio Rentals in Nashville: PA & Mics | SCG Backline',
    metaDescription: 'Corporate event audio rentals in Nashville: wireless and wired mics, PA speakers, mixers and stands for presentations, panels and receptions. Delivery and setup.',
    h1: 'Corporate event audio rentals in Nashville',
    intro: 'Clear speech, background music and a clean setup for presentations, panels and receptions. We can deliver, set up and strike so your team doesn’t have to.',
    cta: 'Ask for a quote',
    parts: [
      { name: 'Speech', text: 'Wireless handhelds for presenters and Q&A, and a wired mic for the podium.', products: ['phoenix-pro-2-channel-wireless-mic-package', 'shure-sm58-microphone'] },
      { name: 'Sound', text: 'A column PA or a speaker pair on stands, sized to the room.', products: ['evolve-50m-portable-speaker-system', 'jbl-eon710-pair', 'pa-speaker-stand'] },
      { name: 'Inputs and feeds', text: 'A small mixer for several mics and laptops, and a splitter to send audio to a stream or recording.', products: ['behringer-flow-8-mixer', 'radial-engineering-lx-2-line-spliter-direct-box', 'xlr-cable'] },
    ],
    faqs: [
      deliveryFaq,
      { q: 'Do you need a certificate of insurance?', a: 'Some orders, such as high-value items or long-term rentals, may need proof of insurance or a business affiliation. Ask when you book and we’ll tell you what’s needed.' },
      { q: 'Can we pay on an invoice?', a: 'Yes. For direct bookings we send a quote and invoice. Call, text or email us with your date and setup.' },
    ],
  },
};

export const FAQ: { q: string; a: string; link?: { href: string; text: string } }[] = [
  { q: 'What equipment do you offer for rent?', a: 'We specialize in professional DJ and live production gear, including Pioneer CDJ-3000s, DJM-A9 mixers, SHEHDS 3W RGB lasers and Rockville ROCKHAZE 700 hazers. Bundle packages and add-ons are also available for full event setups.' },
  { q: 'Where are you located?', a: 'We’re based in Nashville, Tennessee, and serve the greater Middle Tennessee area. Pickup and drop-off are arranged in West Nashville, but delivery or on-site setup is available for an additional fee.' },
  { q: 'Do you offer delivery or setup?', a: 'Yes. Delivery, setup and teardown can be arranged on request for an additional charge depending on distance and setup complexity. For most rentals, clients choose pickup and self-setup to save on costs.' },
  { q: 'Do you require a security deposit?', a: 'Yes. A refundable security deposit is required for all rentals to cover potential damage or loss. The amount depends on the equipment rented and is returned once the gear is inspected after return.' },
  { q: 'What do I need to rent equipment?', a: 'You’ll need a valid photo ID, a signed rental agreement, and a credit or debit card for payment and the security deposit. Some orders may require proof of insurance or a business affiliation for high-value items or long-term rentals.' },
  { q: 'How long is a rental period?', a: 'Rentals are priced by the day, with weekend and weekly rates available. Most Pioneer DJ gear can also be booked in 4- and 8-hour practice blocks. Extended rental terms or multi-event agreements are available on request. Just reach out for a custom quote.' },
  { q: 'What time can I pick up and return?', a: 'Pickups and returns are between 9 AM and 6 PM, every day. You can keep the gear overnight; only the handoffs need to fall in that window.' },
  { q: 'Can I rent CDJs for a few hours to practice?', a: 'Yes. CDJ-3000s, DJM mixers, XDJ all-in-ones and our two- and four-deck booths can be booked in same-day blocks: 4 hours at half the day rate, or 8 hours at 70% of it. Blocks are pickup only. Evening events are charged the day rate.', link: { href: '/cdj-practice-rental', text: 'See practice block rates' } },
  { q: 'What if I damage or lose the equipment?', a: 'You’re responsible for the gear during the rental period. If equipment is damaged, lost or stolen, repair or replacement costs will be deducted from your deposit or billed to you directly. We recommend carrying event or equipment insurance when possible.' },
  { q: 'Do you provide cables and accessories?', a: 'Yes. All rentals come with power cables, Ethernet (Pro DJ Link) cables and audio cables (RCA or XLR as requested). Additional adapters, flight cases or stands can also be provided on request.' },
  { q: 'Can I rent just one piece (e.g., a mixer or player)?', a: 'Absolutely. Each item is available individually, or you can bundle for a discounted rate. Our Pro DJ Bundle includes two CDJ-3000s and one DJM-A9, the exact setup used on top artist riders worldwide.' },
  { q: 'What’s your cancellation policy?', a: 'Cancellations made at least 48 hours before pickup are fully refundable. Cancellations within 48 hours may incur a partial fee. Last-minute cancellations or no-shows are non-refundable.' },
  { q: 'Do you offer technical support or on-site assistance?', a: 'For most rentals, we provide phone and text support during your event window. On-site technical assistance can also be booked in advance for larger setups or performances.' },
];
