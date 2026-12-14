// Single source of truth for portfolio copy. Components never hard-code copy.
// See art-direction.md §4.
//
// stats[].short is the compact label used on the CRT status bar.
// Slide shape: { heading, body?, items?: [{ label, text }], chips?: [string], links?: [{ label, href }], avatar?: { src, alt } }
// Deck slide:  { heading, deck: { src, alt, page } } shows a page of the real deck on the CRT;
//              click / A opens it full screen. Images live in public/assets/decks (1600px WebP).
// Links starting with http open in a new tab (noopener noreferrer); mailto: opens the mail app.
// stat: the one number (or, with no number, the outcome word) on the shelf tag under each cartridge.
// outcome: the one-line result on the "Skip the game" match list (MATCH-* cartridges only).

export const profile = {
  name: 'Vedant Mazumdar',
  tagline: "I build and market things for gaming, esports and sports. Looking for Founder's Office, Strategy and Marketing roles.",
  topbarLine: "Gaming, esports & sports · Founder's Office, Strategy & Marketing",
  bio: 'I have been gaming since I was five. Now I study the business behind it, and I ship working products on the side to prove the ideas. As an in-game leader I make the call, then own the result. I work the same way on a case or a build: find the real problem, pick a plan, put something live, and fix what the scoreboard shows.',
  stats: [
    { value: '9', label: 'Matches on record', short: 'Matches' },
    { value: '8', label: 'Achievements unlocked', short: 'Achievements' },
    { value: '14', label: 'Skills in loadout', short: 'Skills' },
    { value: 'ASC 3', label: 'Valorant Ascendant 3 (IGL)', short: 'Valorant IGL' },
  ],
  links: [
    { label: 'Email', text: 'mazumdarvedant@gmail.com', href: 'mailto:mazumdarvedant@gmail.com' },
    { label: 'LinkedIn', text: 'linkedin.com/in/vedant-mazumdar', href: 'https://linkedin.com/in/vedant-mazumdar' },
    { label: 'Resume', text: 'Download Resume (PDF)', slideLabel: 'Download Resume (PDF)', href: '/Vedant_Mazumdar_Resume.pdf' },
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
    cover: '/assets/covers/cover-one8.webp',
    coverAlt: 'Pixel-art arcade title screen: ONE8 STANDARD, Esports Fitness Benchmark, Stage: Finals Top 8, with esports players at their PCs beside athletes on fitness test stations in a packed arena',
    badge: 'TOP 8',
    stat: "2.8M players · 54 surveyed",
    outcome: "Top 8 at One8 x Masters' Union: a fitness benchmark for esports players, sized on 2.8M tournament players and a 54-player survey.",
    role: 'Case Competition',
    color: '#ff4d5e',
    slides: [
      {
        heading: 'Brief',
        body: 'How One8 grows beyond cricket, starting with competitive gamers.',
      },
      {
        heading: 'Deck · Cover',
        deck: { src: '/assets/decks/one8-01.webp', page: '1/11', alt: "Deck cover: The one8 Standard. Potential, measured. Starting with the athletes nobody trains. Team WeAte LOL, One8 x Masters' Union One Day Challenge." },
      },
      {
        heading: 'The Pitch',
        body: 'Pitched "The one8 Standard": Potential, measured. Starting with the athletes nobody trains. A fitness benchmark launched first with esports players, plus esports org sponsorships and jersey sales as revenue lines.',
      },
      {
        heading: 'Deck · Evidence',
        deck: { src: '/assets/decks/one8-03.webp', page: '3/11', alt: 'Deck page: The need is clearer than the demand. 2.8M tournament players in India; team survey of 54 competitive players: 36 feel strain after long sessions, 26 say it has cost them a match.' },
      },
      {
        heading: 'Deck · Proposition',
        deck: { src: '/assets/decks/one8-06.webp', page: '6/11', alt: 'Deck page: One test, one score, a reason to return. An 18-minute test, one private score, ten minutes of training a day, and a re-test every 8 weeks, shown on a sample score card.' },
      },
      {
        heading: 'Deck · The Ask',
        deck: { src: '/assets/decks/one8-11.webp', page: '11/11', alt: 'Deck page: The ask, fund the first Standard. A 25 lakh rupee pilot budget split across physio, test days, kits, content and a recovery room. Nobody trains these athletes; One8 can set the standard.' },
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
    cover: '/assets/covers/cover-pepperfry.webp',
    coverAlt: 'Pixel-art arcade title screen: PEPPERFRY CX, 1st Runner-Up · 7 Touchpoints, Stage: Delhi NCR, with an isometric furniture showroom, delivery vans and a 7-bar experience index',
    badge: '1ST RUNNER-UP',
    stat: "1st Runner-Up · judged by CRO",
    outcome: "1st Runner-Up, judged by Pepperfry's Chief Revenue Officer: 18–20 NCR retailers benchmarked across 7 touchpoints.",
    role: 'Case Competition',
    color: '#ff7a2f',
    slides: [
      {
        heading: 'Brief',
        body: 'Benchmarking Pepperfry against Delhi NCR furniture retailers.',
      },
      {
        heading: 'Deck · Cover',
        deck: { src: '/assets/decks/pepperfry-01.webp', page: '1/23', alt: "Deck cover: The promise nobody prints. Pepperfry's studio speaks its promise; the page where shoppers decide does not print it. 2 store visits, 30 buyer interviews, 18 brands benchmarked." },
      },
      {
        heading: 'Strategy',
        body: 'Compared the in-store and online buying experience across 18–20 NCR retailers and 7 touchpoints using consumer-behaviour frameworks.',
      },
      {
        heading: 'Deck · The Answer',
        deck: { src: '/assets/decks/pepperfry-02.webp', page: '2/23', alt: "Deck page: Pepperfry loses the sale in the room, not on the catalog. Experience index 60 vs IKEA's 82; 3 of 5 policy answers missing from the product page; 9 of 15 buyers had a late, split or tight delivery." },
      },
      {
        heading: 'Deck · Where the Gap Is',
        deck: { src: '/assets/decks/pepperfry-06.webp', page: '6/23', alt: "Deck page: 56% of Pepperfry's gap to IKEA is in the studio, almost none in the catalog. Bar chart of index points by touchpoint: sales and service lead, product and digital near zero." },
      },
      {
        heading: 'Deck · The Moves',
        deck: { src: '/assets/decks/pepperfry-14.webp', page: '14/23', alt: 'Deck page: Three moves, one each for acquisition, conversion and satisfaction. Find the studio and sit on the exact model; greet, then check fit before payment; room-to-delivery assurance, each with timing, cost and a target.' },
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
    stat: 'Live',
    outcome: 'Live AI admissions assistant for sports academies, in English and Hinglish across 17 sports.',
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
    cover: '/assets/covers/cover-gamecraft.webp',
    coverAlt: 'Pixel-art arcade title screen: GAMECRAFT, Gaming Cafe & Talent Pipeline, Stage: Tier-2 Arena, with a neon-lit gaming cafe full of players and a tournament bracket on the wall',
    badge: 'IN PROGRESS',
    stat: 'In progress',
    outcome: 'In progress: a gaming cafe chain and talent pipeline for Tier 2 cities, in the Venture Initiation Program.',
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
    stat: 'Submitted',
    outcome: 'Submitted: AI launch automation for a long-distance couples app, Case Union 4.0 Round 2.',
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
    stat: '3-hour build',
    outcome: 'Guardrails for an AI buying agent, built in a 3-hour buildathon.',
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
    code: 'MATCH-07',
    icon: [
      '...#####...',
      '..##..###..',
      '.##...####.',
      '.#....####.',
      '.#....#####',
      '.#.........',
      '.#........#',
      '..##....##.',
      '...######..',
      '...........',
    ],
    title: 'HERO MOTOCORP 30% STAKE',
    badge: 'DECISION MEMO',
    stat: 'Argued against',
    outcome: 'Argued against a 30% stake in Hero MotoCorp: 15+ ratios from the FY26 filings plus a governance read, written as a decision memo.',
    role: 'Financial & Governance Analysis',
    color: '#b7f04a',
    slides: [
      {
        heading: 'The Call',
        body: 'Should an acquirer take a 30% stake in Hero MotoCorp? Judge it on the board, not just the P&L: a minority stake buys influence over governance without control of operations.',
      },
      {
        heading: 'Two Questions',
        body: 'Is the business performing? Run the financials. Is this a board you would want to sit across from at 30%? Run the governance structure.',
      },
      {
        heading: 'Ratio Work',
        body: 'Built 15+ financial ratios and common-size statements from the FY26 consolidated filings, then compared FY26 against FY25 and sector peers to separate cyclical movement from real trend.',
      },
      {
        heading: 'The Governance Question',
        body: 'Analysed board composition, management commentary and governance disclosures: the half of the call that headline profit cannot answer.',
      },
      {
        heading: 'Result',
        body: 'Argued against taking the 30% stake, written as a decision memo, not a summary.',
      },
    ],
  },
  {
    code: 'MATCH-08',
    icon: [
      '.....#.....',
      '...#####...',
      '.#########.',
      '...........',
      '.#.#.#.#.#.',
      '.#.#.#.#.#.',
      '.#.#.#.#.#.',
      '...........',
      '###########',
      '...........',
    ],
    title: 'ICICI BANK & HAL',
    badge: '2 SECTORS',
    stat: '2 sectors',
    outcome: "Judged ICICI Bank against its competitors and HAL against India's defence pipeline, presented as recommendations.",
    role: 'Business & Functional Analysis',
    color: '#7fe3ff',
    slides: [
      {
        heading: 'Brief',
        body: 'Two companies whose performance cannot be read off a P&L: a private bank in a consolidating market, and a state defence manufacturer whose fortunes track national procurement rather than commercial demand.',
      },
      {
        heading: 'ICICI Bank',
        body: 'Judge a bank by where it sits against competitors, not by its own growth rate. Benchmarked ICICI Bank\'s financial performance against its competitive positioning to find where growth was actually being won.',
      },
      {
        heading: 'HAL',
        body: "Judge a defence supplier by the order book it is aligned to, not the margins it reports. Mapped HAL's operations, production capability and financials against India's stated defence pipeline.",
      },
      {
        heading: 'Result',
        body: 'Presented both as recommendations with the reasoning exposed, not conclusions: ICICI benchmarked against its rivals, HAL tested against the defence order book.',
      },
    ],
  },
  {
    code: 'MATCH-09',
    icon: [
      '.....#.....',
      '....###....',
      '....#.#....',
      '.....#.....',
      '...#####...',
      '...#####...',
      '...#####...',
      '...#####...',
      '.#########.',
      '...........',
    ],
    title: 'AFTERHOURS',
    badge: '₹4L SALES',
    stat: '₹4L in sales',
    outcome: "Co-founded a D2C ambient lighting & home decor store, Jun'26 – Sep'26: ₹4L in sales.",
    role: "Co-Founder · Jun'26 – Sep'26",
    color: '#ffcf5a',
    slides: [
      {
        heading: 'The Call',
        body: 'Run two categories at two price points off one storefront, accepting a messier catalogue in exchange for a second reason to buy.',
      },
      {
        heading: 'Problem',
        body: 'Ambient lighting and decor is a crowded, low-differentiation D2C category where most new stores compete on price and lose. No brand, and no capital to buy attention.',
      },
      {
        heading: 'Approach',
        body: 'Ambient lighting and candles at deliberately different price points, with separate online and offline pricing. Protect contribution margin per category first, then spend on traffic.',
      },
      {
        heading: 'Execution',
        body: 'Built the Shopify storefront end to end (Razorpay Magic Checkout + COD), set up GST registration, Shiprocket logistics, Google Analytics KPI tracking and Meta ads, and sourced both lines from Gaffar Market, DeoDap and a direct candle manufacturer.',
      },
      {
        heading: 'Result',
        body: "Generated ₹4L in sales as Co-Founder, Jun'26 – Sep'26, with unit economics structured per category to hold contribution margin.",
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
    stat: '3 side quests',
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
    stat: '8 achievements',
    role: 'Origin, Loadout & Achievements',
    color: '#39e36b',
    slides: [
      {
        heading: 'Origin Story',
        avatar: { src: '/assets/props/vedant-16bit.webp', alt: 'Player 1: 16-bit pixel portrait of Vedant in a cream polo against a neon grid' },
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
        avatar: { src: '/assets/props/vedant-16bit.webp', alt: 'Player 1: 16-bit pixel portrait of Vedant in a cream polo against a neon grid' },
        body: "Hiring for a Founder's Office or marketing role in gaming, esports or sports? Send me an invite.",
        links: profile.links.map((l) => ({ label: l.slideLabel ?? l.label, href: l.href })),
      },
    ],
  },
  {
    code: 'PLAY-01',
    icon: [
      '.....#.....',
      '...#####...',
      '..#..#..#..',
      '.#...#...#.',
      '####.#.####',
      '.#...#...#.',
      '..#..#..#..',
      '...#####...',
      '.....#.....',
      '...........',
    ],
    title: 'IGL AIM LAB',
    stat: 'Playable',
    role: '15-Second Reaction Benchmark',
    color: '#ff4655',
    game: 'aim', // boots the playable mini-game instead of slides
    slides: [{ heading: 'Aim Lab' }],
  },
]

// Hidden broadcast channels: CH−/CH+ on the TV with the bay empty (glow = light spill on the wall).
export const channels = [
  { num: '03', glow: '#2b45ff' },
  { num: '07', glow: '#ffb000' },
  { num: '11', glow: '#ff3b5c' },
]
export const broadcast = {
  // CH 07 — the achievements ticker (scrolls along the bottom of the "broadcast").
  ticker: [
    { tag: 'TOP 8', text: 'One8 One Day Challenge · finals at One8 x Masters\' Union' },
    { tag: '1ST RUNNER-UP', text: "Pepperfry CX · judged by Pepperfry's Chief Revenue Officer" },
    { tag: 'WINNER', text: 'College Valorant Tournament · in-game leader' },
    { tag: 'ASCENDANT 3', text: 'Valorant ranked' },
    { tag: 'LIVE', text: 'PlayLead AI · admissions engine for 17 sports' },
    { tag: 'WINNER', text: 'IPL Auction' },
    { tag: 'GOLD', text: 'International English Olympiad' },
    { tag: 'QUALIFIER', text: 'Regional Mathematics Olympiad (RMO)' },
  ],
  // CH 11 — VenroX, the gaming channel.
  venrox: {
    name: 'VENROX LIVE TV',
    blurb: 'Valorant ranked streams and variety PC games, streamed on OBS.',
    href: 'https://youtube.com/@VenroXlive',
  },
}
