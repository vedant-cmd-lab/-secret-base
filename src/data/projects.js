// Single source of truth for portfolio copy. Components never hard-code copy.
// See art-direction.md §4.
//
// stats[].short is the compact label used on the CRT status bar.
// Slide shape: { heading, body?, items?: [{ label, text }], chips?: [string], links?: [{ label, href }] }
// Links starting with http open in a new tab (noopener noreferrer); mailto: opens the mail app.

export const profile = {
  name: 'Vedant Mazumdar',
  tagline: "I build and market things for gaming, esports and sports. Looking for Founder's Office and marketing roles.",
  bio: 'I have been gaming since I was five. Now I study the business behind it, and I ship working products on the side to prove the ideas. As an in-game leader I make the call, then own the result. I work the same way on a case or a build: find the real problem, pick a plan, put something live, and fix what the scoreboard shows.',
  stats: [
    { value: '6', label: 'Matches on record', short: 'Matches' },
    { value: '8', label: 'Achievements unlocked', short: 'Achievements' },
    { value: '14', label: 'Skills in loadout', short: 'Skills' },
    { value: 'ASC 3', label: 'Valorant Ascendant 3 (IGL)', short: 'Valorant IGL' },
  ],
  links: [
    { label: 'Email', text: 'mazumdarvedant@gmail.com', href: 'mailto:mazumdarvedant@gmail.com' },
    { label: 'LinkedIn', text: 'linkedin.com/in/vedant-mazumdar', href: 'https://linkedin.com/in/vedant-mazumdar' },
    { label: 'GitHub', text: 'github.com/vedant-cmd-lab', href: 'https://github.com/vedant-cmd-lab' },
    { label: 'YouTube · VenroX', text: 'youtube.com/@VenroXlive', href: 'https://youtube.com/@VenroXlive' },
  ],
}

export const cartridges = [
  {
    code: 'MATCH-01',
    icon: [
      '....###....',
      '.....#.....',
      '...#####...',
      '..#.....#..',
      '.#...#...#.',
      '.#...#...#.',
      '.#....##.#.',
      '..#.....#..',
      '...#####...',
      '...........',
    ],
    title: 'ONE8 ONE DAY CHALLENGE',
    badge: 'TOP 8',
    role: 'Case Competition',
    color: '#ff4d5e',
    slides: [
      {
        heading: 'Brief',
        body: 'How One8 grows beyond cricket, starting with competitive gamers.',
      },
      {
        heading: 'The Pitch',
        body: 'Pitched "The one8 Standard": Potential, measured. Starting with the athletes nobody trains. A fitness benchmark launched first with esports players, plus esports org sponsorships and jersey sales as revenue lines.',
      },
      {
        heading: 'Result',
        body: "Team of four (Team WeAte LOL: Vedant Mazumdar, Prakul Bansal, Vaibhave Pasari, Palak Singh). Reached the Top 8 and presented in the final round at One8 x Masters' Union.",
      },
    ],
  },
  {
    code: 'MATCH-02',
    icon: [
      '...........',
      '.#########.',
      '.#########.',
      '.#########.',
      '###########',
      '##.#####.##',
      '###########',
      '###########',
      '.#.......#.',
      '...........',
    ],
    title: 'PEPPERFRY CX',
    cover: '/assets/covers/pepperfry.webp',
    coverAlt: 'Pixel-art title screen: PEPPERFRY CX, 1st Runner Up · NCR Index, with a furniture showroom and a CX radar chart',
    badge: '1ST RUNNER-UP',
    role: 'Case Competition',
    color: '#ff7a2f',
    slides: [
      {
        heading: 'Brief',
        body: 'Benchmarking Pepperfry against Delhi NCR furniture retailers.',
      },
      {
        heading: 'Strategy',
        body: 'Compared the in-store and online buying experience across 18–20 NCR retailers and 7 touchpoints using consumer-behaviour frameworks.',
      },
      {
        heading: 'Result',
        body: "Won 1st Runner-Up, judged by Pepperfry's Chief Revenue Officer.",
      },
    ],
  },
  {
    code: 'MATCH-03',
    icon: [
      '...........',
      '.#########.',
      '###########',
      '###########',
      '##.##.##.##',
      '###########',
      '.#########.',
      '..##.......',
      '.##........',
      '...........',
    ],
    title: 'PLAYLEAD AI',
    cover: '/assets/covers/playlead.webp',
    coverAlt: 'Pixel-art title screen: PLAYLEAD AI, 17 Sports · Admissions Engine, with stadium lights and lead-scoring meters',
    badge: 'LIVE',
    role: 'Build',
    color: '#18d4c4',
    slides: [
      {
        heading: 'Problem',
        body: 'Sports academies lose students because parent enquiries on WhatsApp, calls and walk-ins get slow replies from busy coaches.',
      },
      {
        heading: 'Solution',
        body: 'Built an AI admissions assistant that replies instantly in English or Hinglish about programs, fees and timings across 17 sports, scoring leads Hot/Warm/Cold into one pipeline with human handoff.',
      },
      {
        heading: 'Live App',
        body: 'Live at playlead-ai.vercel.app.',
        links: [{ label: 'Open PlayLead AI', href: 'https://playlead-ai.vercel.app' }],
      },
    ],
  },
  {
    code: 'MATCH-04',
    icon: [
      '...........',
      '...........',
      '.#########.',
      '###.#######',
      '##...###.##',
      '###.###.###',
      '.#########.',
      '..##...##..',
      '...........',
      '...........',
    ],
    title: 'GAMECRAFT',
    cover: '/assets/covers/gamecraft.webp',
    coverAlt: 'Pixel-art title screen: GAMECRAFT ACADEMY, Esports GTM, with a team strategy room and tactics board',
    badge: 'IN PROGRESS',
    role: 'Venture',
    color: '#8f5bff',
    slides: [
      {
        heading: 'Problem',
        body: 'A gaming cafe chain for Tier 2 cities that people can trust, solving teammate discovery when friends are offline and the toxicity that keeps women out of gaming cafes.',
      },
      {
        heading: 'Model',
        body: '"A venue-based talent pipeline. The cafe is the channel. The academy is the business. Placement is the product." The cafe comes first, later hosting bootcamps and industry training.',
      },
      {
        heading: 'Status',
        body: "Running through the Venture Initiation Program at Masters' Union with Prakul Bansal and Vaibhave Pasari. Early stage, actively tested.",
      },
    ],
  },
  {
    code: 'MATCH-05',
    icon: [
      '...........',
      '..##...##..',
      '.####.####.',
      '###########',
      '###########',
      '.#########.',
      '..#######..',
      '...#####...',
      '....###....',
      '.....#.....',
    ],
    title: 'SOULTIED GTM',
    badge: 'SUBMITTED',
    role: 'Build · Case Union 4.0',
    color: '#ff6fb5',
    slides: [
      {
        heading: 'Brief',
        body: 'AI-powered launch automation for Soultied, an app for long-distance couples: "Two seats, one room."',
      },
      {
        heading: 'System',
        body: '"A go-to-market machine that wins couples, not users. Two stages running end to end, a person approving everything."',
      },
      {
        heading: 'Deliverable',
        body: 'Round 2 entry for the AI & Analytics wing of Case Union 4.0: a working Python project with deck, run sheet and demo video.',
      },
    ],
  },
  {
    code: 'MATCH-06',
    icon: [
      '###########',
      '#.........#',
      '#........##',
      '#.......#.#',
      '#.#....#..#',
      '.#.#..#..#.',
      '.#..##...#.',
      '..#.....#..',
      '...#...#...',
      '....###....',
    ],
    title: 'AGENTGUARD',
    badge: '3-HOUR BUILD',
    role: 'Buildathon',
    color: '#4da3ff',
    slides: [
      {
        heading: 'Insight',
        body: 'Purchases by an AI buying agent can each look safe yet add up to a costly mistake, and agents forget earlier sessions.',
      },
      {
        heading: 'Guardrails',
        body: 'Four fixed rules: duplicate payment, total budget, approved supplier, and approval limit with split-order detection.',
      },
      {
        heading: 'Mechanism',
        body: 'A persistent purchase ledger plus a human approve/reject checkpoint, built in 3 hours at an in-person buildathon.',
      },
    ],
  },
  {
    code: 'SIDE-Q',
    icon: [
      '.....#.....',
      '....###....',
      '...##.##...',
      '..###.###..',
      '.####.####.',
      '#####.#####',
      '.#########.',
      '..###.###..',
      '...#####...',
      '....###....',
    ],
    title: 'SIDE QUESTS',
    role: 'Builds & Channel',
    color: '#ffb000',
    slides: [
      {
        heading: 'Aaj Kya Pehnu',
        body: 'Solves the "I have nothing to wear" problem by building outfits from clothes you already own.',
        links: [{ label: 'Open Aaj Kya Pehnu', href: 'https://aaj-kya-pehnu.vercel.app' }],
      },
      {
        heading: 'Sur Detective',
        body: 'A game where you guess Bollywood and English songs from short intro clips.',
      },
      {
        heading: 'VenroX',
        body: 'My gaming channel: Valorant ranked streams and variety PC games, streamed on OBS.',
        links: [{ label: 'Watch VenroX on YouTube', href: 'https://youtube.com/@VenroXlive' }],
      },
    ],
  },
  {
    code: 'BIOS',
    icon: [
      '...#####...',
      '..#######..',
      '..##.#.##..',
      '..#######..',
      '...#...#...',
      '....###....',
      '.#########.',
      '###########',
      '###########',
      '...........',
    ],
    title: 'PLAYER PROFILE',
    role: 'Origin, Loadout & Achievements',
    color: '#39e36b',
    slides: [
      {
        heading: 'Origin Story',
        items: [
          { label: 'LV 1 · FIRST BOOT', text: 'Gaming since age 5–6: GTA Vice City and Counter-Strike on my own laptop by 2nd grade. Spawned in Pune.' },
          { label: 'LV 2 · BUSINESS BASICS', text: 'BBA in Delhi (finished 2026).' },
          { label: 'LV 3 · REAL STAKES', text: 'Underwriting & Reinsurance Intern, commercial lines, Go Digit General Insurance (2025).' },
          { label: 'LV 4 · MAIN QUEST', text: "Sports Management & Gaming at Masters' Union, Gurugram (Class of 2027)." },
        ],
      },
      {
        heading: '14-Skill Loadout',
        chips: [
          'GTM', 'Sponsorship', 'Case Decks', 'Claude Code', 'Vercel', 'Supabase', 'Shopify',
          'Meta Ads', 'GA4', 'Streaming (OBS)', 'In-Game Leader', 'Underwriting', 'Consumer Research', 'Automation (Make.com)',
        ],
      },
      {
        heading: '8 Achievements Unlocked',
        items: [
          { label: 'SHOT CALLER', text: 'College Valorant Tournament Winner (IGL)' },
          { label: 'ASCENDANT 3', text: 'Valorant rank' },
          { label: 'FINAL TABLE', text: 'Top 8, One8 Challenge' },
          { label: 'PODIUM', text: '1st Runner-Up, Pepperfry' },
          { label: 'WORDSMITH', text: 'Intl. English Olympiad Winner' },
          { label: 'NUMBER CRUNCHER', text: 'RMO Qualifier' },
          { label: 'GOLD VOICE', text: 'Regional Gold, Vocal Music (Nationals)' },
          { label: 'SMASH', text: 'Badminton Tournament Winner' },
        ],
        grid: true,
      },
      {
        heading: 'Queue Up With Me',
        body: "Hiring for a Founder's Office or marketing role in gaming, esports or sports? Send me an invite.",
        links: profile.links.map((l) => ({ label: l.label, href: l.href })),
      },
    ],
  },
]
