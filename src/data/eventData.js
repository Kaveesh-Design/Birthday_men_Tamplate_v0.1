import birthdayBoyPhoto from '../assets/birthday-boy.jpg'

/**
 * Centralized event configuration for the Fancy Men's Birthday Invitation.
 * Edit this file to customize the birthday boy's name, photo, date, venue, and guest message.
 */
export const EVENT_DATA = {
  theme: 'mens-royal-gala-white',
  celebrantName: 'Daniel Mercer',
  shortName: 'Daniel',
  milestone: '30th Birthday',
  tagline: 'A Royal Evening of Joy, Laughter & Celebration',
  photo: birthdayBoyPhoto,

  // Target ISO timestamp for the live countdown (auto-falls back to 45 days ahead if past)
  eventDateISO: '2027-02-14T19:30:00+05:30',
  displayDate: 'Saturday, February 14, 2027',
  displayTime: '7:30 PM – Late',
  dressCode: 'Smart Casual · White, Royal Blue & Gold Accents',
  venueShort: 'The Harborview Pavilion',

  // Warm invitation message addressed to all party guests
  guestMessage: {
    greeting: 'Dear Friends & Loved Ones,',
    body: [
      'A milestone like turning 30 is only truly special because of the amazing people who fill my life with laughter, support, and unforgettable memories.',
      'I would be honored and thrilled to have you join me as we celebrate together—expect great music, delicious food, sparkling toasts, and a night full of joy!',
    ],
    closing: 'With warm wishes & excitement,',
    signature: 'Daniel',
  },

  schedule: [
    { time: '7:30 PM', title: 'Grand Arrival & Welcome Drinks', detail: 'Refreshing mocktails, sparkling toasts & warm welcomes' },
    { time: '8:30 PM', title: 'Feast & Good Company', detail: 'Curated dinner spread, live grill & endless laughs' },
    { time: '9:30 PM', title: 'Cake Cutting & Birthday Song', detail: 'Make a wish, cheer together & capture the moment' },
    { time: '10:15 PM', title: 'DJ Set & Celebration', detail: 'Upbeat classics, dancing & unforgettable memories' },
  ],

  music: {
    trackTitle: 'Happy Birthday Song',
    artist: 'Celebration Piano Mix',
  },
}
