import birthdayBoyPhoto from '../assets/birthday-boy.jpg'

/**
 * Centralized event configuration for the Luxury Midnight & Gold Birthday Invitation.
 * Change `age` (e.g., 21, 25, 30, 50) to update the staggered metallic foil numerals
 * on both the interactive 3D book cover and the invitation hero automatically.
 */
export const EVENT_DATA = {
  theme: 'mens-midnight-foil',
  celebrantName: 'Daniel Mercer',
  shortName: 'Daniel',
  age: 30,
  ordinal: 'TH',
  milestone: '30th Birthday',
  tagline: 'An Evening of Timeless Style & Celebration',
  photo: birthdayBoyPhoto,

  // Target ISO timestamp for the live countdown (auto-falls back to 45 days ahead if past)
  eventDateISO: '2027-02-14T19:30:00+05:30',
  displayDate: 'Saturday, February 14, 2027',
  displayDateShort: 'FEBRUARY 14TH',
  displayTime: '7:30 PM – Late',
  displayTimeShort: 'FROM 7:30 PM',
  dressCode: 'Black Tie Optional · Midnight Black, Navy & Gold',
  venueShort: 'The Harborview Pavilion',
  venueLines: [
    'The Harborview Pavilion',
    '420 Harbourfront Blvd',
    'Colombo 03',
  ],

  guestMessage: {
    greeting: 'Dear Friends & Loved Ones,',
    body: [
      'A milestone like turning 30 is only truly special because of the remarkable people who fill my life with laughter, loyalty, and unforgettable memories.',
      'I would be honored to have you join me as we raise a glass to the chapter ahead—expect great music, fine dining, sparkling toasts, and a night to remember.',
    ],
    closing: 'With warm wishes & excitement,',
    signature: 'Daniel',
  },

  schedule: [
    { time: '7:30 PM', title: 'Grand Arrival & Cocktails', detail: 'Welcome drinks, sparkling toasts & rooftop ambiance' },
    { time: '8:30 PM', title: 'Dinner & Good Company', detail: 'Curated tasting spread, live grill & laughter' },
    { time: '9:30 PM', title: 'Cake Cutting & Birthday Song', detail: 'Make a wish, cheer together & group photos' },
    { time: '10:15 PM', title: 'DJ Set & After-Hours', detail: 'Timeless classics, house beats & late-night vibes' },
  ],

  music: {
    trackTitle: 'Happy Birthday Song',
    artist: 'Celebration Piano Mix',
  },
}
