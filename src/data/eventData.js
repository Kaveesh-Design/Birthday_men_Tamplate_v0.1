/**
 * Centralized event configuration for the Birthday Invitation.
 * Edit this file to customize the celebrant, date, venue, message, and gallery
 * without modifying any 3D or UI component code.
 */
export const EVENT_DATA = {
  theme: 'mens-midnight-gold',
  celebrantName: 'Daniel Mercer',
  shortName: 'Daniel',
  milestone: '30th Birthday',
  tagline: 'A Night of Midnight Elegance & Celebration',
  hostLine: 'Hosted by The Mercer Family & Friends',

  // Target ISO timestamp for the live countdown (automatically defaults to ~45 days ahead if in the past)
  eventDateISO: '2027-02-14T19:30:00+05:30',
  displayDate: 'Saturday, February 14, 2027',
  displayTime: '7:30 PM – Late',
  dressCode: 'Black Tie Optional · Midnight Navy, Black & Gold',

  venue: {
    name: 'The Obsidian Rooftop Lounge',
    addressLine1: '420 Harbourfront Boulevard, Penthouse Level',
    addressLine2: 'Colombo 03, Western Province',
    coordinates: { lat: 6.9147, lng: 79.8487 },
    mapUrl: 'https://maps.google.com/?q=6.9147,79.8487',
    parkingNote: 'Complimentary valet parking available at the main porte-cochère.',
  },

  message: {
    heading: 'A Toast to Another Remarkable Chapter',
    paragraphs: [
      'Thirty years of bold adventures, late-night laughs, unforgettable milestones, and the incredible people who stood by every step of the way.',
      'Join us high above the city lights for an evening of signature cocktails, great music, fine dining, and memories worth raising a glass to.',
    ],
    signature: '— See you on the rooftop',
  },

  schedule: [
    { time: '7:30 PM', title: 'Arrival & Welcome Drinks', detail: 'Champagne & smoked Old Fashioneds on the terrace' },
    { time: '8:30 PM', title: 'Dinner & Toasts', detail: 'Curated tasting menu under the night sky' },
    { time: '9:45 PM', title: 'Midnight Cake & Celebration', detail: 'Speeches, cake cutting & champagne tower' },
    { time: '10:30 PM', title: 'DJ Set & After-Hours', detail: 'Deep house, classics & rooftop dancing' },
  ],

  gallery: [
    {
      id: 'g1',
      title: 'City Lights',
      subtitle: 'Golden Hour Over the Skyline',
      accent: '#D4AF37',
      bg: 'linear-gradient(135deg, #071426 0%, #102B50 55%, #1c3d6e 100%)',
      year: '2026',
    },
    {
      id: 'g2',
      title: 'Alpine Escape',
      subtitle: 'Weekend in the Highlands',
      accent: '#318CE7',
      bg: 'linear-gradient(135deg, #05080F 0%, #0d223f 50%, #1c4e80 100%)',
      year: '2025',
    },
    {
      id: 'g3',
      title: 'The Crew',
      subtitle: 'Brotherhood & Celebrations',
      accent: '#C0C7D1',
      bg: 'linear-gradient(135deg, #090d16 0%, #182334 55%, #2c3e55 100%)',
      year: '2025',
    },
    {
      id: 'g4',
      title: 'Open Road',
      subtitle: 'Coastal Drive at Dusk',
      accent: '#D4AF37',
      bg: 'linear-gradient(135deg, #05080F 0%, #16243a 60%, #3d3115 100%)',
      year: '2024',
    },
    {
      id: 'g5',
      title: 'Black Tie Night',
      subtitle: 'Annual Gala Evening',
      accent: '#E6C96E',
      bg: 'linear-gradient(135deg, #060911 0%, #10223d 65%, #262319 100%)',
      year: '2024',
    },
    {
      id: 'g6',
      title: 'New Horizons',
      subtitle: 'Chasing What Comes Next',
      accent: '#318CE7',
      bg: 'linear-gradient(135deg, #071426 0%, #113058 55%, #1b5299 100%)',
      year: '2023',
    },
  ],

  music: {
    trackTitle: 'Midnight Champagne (Ambient Mix)',
    artist: 'KandD Celebration Studio',
  },
}
