const seedEvents = [
  {
    eventCode: 'EVT-1001',
    name: 'Midnight Symphony: Electronic & Orchestra Live',
    description:
      'An awe-inspiring audiovisual convergence where a 60-piece philharmonic orchestra meets modular synthesizers and spatial 360-degree stage projection. Experience bespoke compositions crafted for one unforgettable evening.',
    category: 'Concert',
    venue: 'Madison Square Garden, New York',
    date: new Date('2027-02-14T20:00:00.000Z'),
    time: '20:00',
    price: 145,
    totalSeats: 500,
    availableSeats: 168,
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    eventCode: 'EVT-1002',
    name: 'FutureStack Global Tech Summit 2027',
    description:
      'Three days of keynotes, live architecture deep-dives, and hands-on AI & cloud engineering sessions led by principal engineers and founders shaping the next decade of software.',
    category: 'Conference',
    venue: 'Moscone Center, San Francisco',
    date: new Date('2027-03-10T09:00:00.000Z'),
    time: '09:00',
    price: 299,
    totalSeats: 1200,
    availableSeats: 420,
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    eventCode: 'EVT-1003',
    name: 'Championship Finals: Apex Arena Clash',
    description:
      'High-stakes championship action under the stadium lights. Witness elite athletes battle in the decisive finals matchup with courtside energy, halftime light shows, and VIP lounge access.',
    category: 'Sports',
    venue: 'Chase Center, San Francisco',
    date: new Date('2027-02-22T19:30:00.000Z'),
    time: '19:30',
    price: 185,
    totalSeats: 800,
    availableSeats: 92,
    image:
      'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    eventCode: 'EVT-1004',
    name: 'The Phantom of Midnight — Gala Premiere',
    description:
      'A critically acclaimed theatrical production reimagined with dramatic chiaroscuro lighting, velvet acoustics, and an international cast performing on an intricate rotating stage.',
    category: 'Theatre',
    venue: 'Royal Opera House, London',
    date: new Date('2027-03-04T19:00:00.000Z'),
    time: '19:00',
    price: 160,
    totalSeats: 400,
    availableSeats: 112,
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    eventCode: 'EVT-1005',
    name: 'Neon Horizon Music & Arts Festival',
    description:
      'Four curated stages featuring headlining electronic, indie, and neo-soul artists alongside interactive kinetic light sculptures, culinary pop-ups, and late-night afterparty sets.',
    category: 'Festival',
    venue: 'Zilker Park, Austin',
    date: new Date('2027-04-18T16:00:00.000Z'),
    time: '16:00',
    price: 220,
    totalSeats: 2000,
    availableSeats: 640,
    image:
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    eventCode: 'EVT-1006',
    name: 'AI Systems Architecture Masterclass',
    description:
      'An intensive small-cohort engineering workshop covering multi-agent orchestration, vector retrieval optimization, latency profiling, and production observability.',
    category: 'Workshop',
    venue: 'Pier 27 Studio, San Francisco',
    date: new Date('2027-01-28T10:00:00.000Z'),
    time: '10:00',
    price: 120,
    totalSeats: 120,
    availableSeats: 38,
    image:
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1007',
    name: 'Velvet Echoes Acoustic World Tour',
    description:
      'Intimate arena arrangements stripped back to warm strings, grand piano, and soaring vocals in an acoustically engineered dome setting.',
    category: 'Concert',
    venue: 'The O2 Arena, London',
    date: new Date('2027-03-27T20:30:00.000Z'),
    time: '20:30',
    price: 135,
    totalSeats: 650,
    availableSeats: 240,
    image:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1008',
    name: 'Global Design & Product Leadership Forum',
    description:
      'Design VPs, creative directors, and product founders gather to dissect craft-led software, design systems at scale, and human-centered interaction patterns.',
    category: 'Conference',
    venue: 'Javits Center, New York',
    date: new Date('2027-04-08T09:30:00.000Z'),
    time: '09:30',
    price: 340,
    totalSeats: 700,
    availableSeats: 290,
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1009',
    name: 'Grand Prix Night Circuit: Velocity Cup',
    description:
      'Under floodlit skyline straights, experience blistering cornering speeds, pit-lane strategy, and trackside hospitality at the premier night street race.',
    category: 'Sports',
    venue: 'Marina Bay Circuit, Singapore',
    date: new Date('2027-05-15T20:00:00.000Z'),
    time: '20:00',
    price: 275,
    totalSeats: 1500,
    availableSeats: 310,
    image:
      'https://images.unsplash.com/photo-1541443131876-44b03de101c5?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1010',
    name: 'Hamlet: A Contemporary Noir Staging',
    description:
      'Shakespeare’s timeless tragedy recast in a rain-slicked mid-century metropolis with live jazz underscore and razor-sharp ensemble performances.',
    category: 'Theatre',
    venue: 'Lincoln Center Theater, New York',
    date: new Date('2027-02-06T19:30:00.000Z'),
    time: '19:30',
    price: 115,
    totalSeats: 350,
    availableSeats: 84,
    image:
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1011',
    name: 'Solarflare Underground Synthwave Night',
    description:
      'Carved into natural red sandstone monoliths, this sold-out open-air spectacle pairs analog synth legends with laser choreography beneath the desert stars.',
    category: 'Concert',
    venue: 'Red Rocks Amphitheatre, Denver',
    date: new Date('2027-05-02T21:00:00.000Z'),
    time: '21:00',
    price: 95,
    totalSeats: 900,
    availableSeats: 0,
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1012',
    name: 'Cloud Native & Distributed Systems Conf',
    description:
      'Europe’s flagship systems engineering gathering exploring Kubernetes internals, consensus protocols, edge runtimes, and zero-trust infrastructure.',
    category: 'Conference',
    venue: 'Messe Berlin, Berlin',
    date: new Date('2027-06-11T08:30:00.000Z'),
    time: '08:30',
    price: 260,
    totalSeats: 950,
    availableSeats: 510,
    image:
      'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1013',
    name: 'Premier Tennis Open: Night Quarterfinals',
    description:
      'Championship-tier baseline rallies under the retractable roof. Includes access to the Champions Terrace and player warm-up viewing deck.',
    category: 'Sports',
    venue: 'Rod Laver Arena, Melbourne',
    date: new Date('2027-01-21T18:30:00.000Z'),
    time: '18:30',
    price: 210,
    totalSeats: 1000,
    availableSeats: 140,
    image:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
  {
    eventCode: 'EVT-1014',
    name: 'Autumn Jazz & Chamber Retrospective',
    description:
      'An archival tribute performance celebrating classic Blue Note recordings and modern chamber improvisations inside Carnegie Hall’s iconic main auditorium.',
    category: 'Theatre',
    venue: 'Carnegie Hall, New York',
    date: new Date('2026-11-18T19:00:00.000Z'),
    time: '19:00',
    price: 110,
    totalSeats: 300,
    availableSeats: 42,
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80',
    featured: false,
  },
];

module.exports = {
  seedEvents,
};
