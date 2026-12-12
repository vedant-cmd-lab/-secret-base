// Single source of truth for cartridge content. Components never hard-code copy.
// See art-direction.md §4.

export const cartridges = [
  {
    code: 'PRJ-01',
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
    role: '1st Runner Up · Team Pitch Lead',
    period: "Oct '26",
    color: '#ff7a2f',
    slides: [
      {
        heading: 'Challenge',
        body: "Live Consulting Challenge for Pepperfry's Furniture Retail CX in Delhi NCR.",
      },
      {
        heading: 'Strategy',
        body: 'Benchmarked Pepperfry against 18–20 NCR furniture retailers across 7 touchpoints, from store to delivery; built a Furniture Experience Index on evoked set, attitude, attribution, and decision-rule frameworks.',
      },
      {
        heading: 'Outcome',
        body: "Pitched the CX scorecard as a 6-minute story to Pepperfry's Chief Revenue Officer and won 1st Runner Up.",
      },
    ],
  },
  {
    code: 'PRJ-02',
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
    role: 'Founder & Builder',
    period: "Sep '26–Present",
    color: '#18d4c4',
    slides: [
      {
        heading: 'Product',
        body: 'Vertical SaaS AI admissions assistant built and deployed for sports academies across 17 sports.',
      },
      {
        heading: 'Workflow',
        body: 'Designed Hot/Warm/Cold lead scoring, a New-to-Converted pipeline, and human handoff in English and Hinglish.',
      },
      {
        heading: 'Pricing & GTM',
        body: 'Structured 3 SaaS tiers at ₹999–4,999/month based on conversation volume with a free no-card trial.',
      },
    ],
  },
  {
    code: 'PRJ-03',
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
    title: 'GAMECRAFT ACADEMY',
    cover: '/assets/covers/gamecraft.webp',
    coverAlt: 'Pixel-art title screen: GAMECRAFT ACADEMY, Esports GTM, with a team strategy room and tactics board',
    role: 'Founder',
    period: "Sep '26–Present",
    color: '#8f5bff',
    slides: [
      {
        heading: 'Concept',
        body: 'Original venture — a 4-vertical esports and gaming career institute.',
      },
      {
        heading: 'GTM & Pivots',
        body: "Built the full GTM (need gap, STP, marketing mix, launch) and pivoted twice after testing compliance against India's 2025 Online Gaming Act and weak market claims.",
      },
      {
        heading: 'Validation',
        body: 'Validating demand via primary surveys on pricing, parent scepticism, and competitors including Skyesports and Weare1 Academy.',
      },
    ],
  },
  {
    code: 'PRJ-04',
    icon: [
      '....###....',
      '...#####...',
      '..#######..',
      '.#########.',
      '.....#.....',
      '.....#.....',
      '.....#.....',
      '...#####...',
      '..#######..',
      '...........',
    ],
    title: 'AFTERHOURS',
    role: 'Co-Founder',
    period: "Jun–Sep '26",
    url: 'https://afterhour.store',
    color: '#ffb000',
    slides: [
      {
        heading: 'Traction',
        body: 'D2C ambient lighting & home decor venture that generated ₹4L in sales.',
      },
      {
        heading: 'Execution',
        body: 'Owned the Shopify storefront, catalog, checkout, and logistics end to end; protected contribution margins by structuring unit economics across 2 categories and online/offline pricing.',
      },
      {
        heading: 'Growth',
        body: 'Enabled GTM readiness via GST registration, Google Analytics KPI tracking, Meta ads, and vendor onboarding.',
      },
    ],
  },
  {
    code: 'BIOS',
    icon: [
      '###########',
      '#.........#',
      '#.#.......#',
      '#..#......#',
      '#.#..###..#',
      '#.........#',
      '###########',
      '....###....',
      '..#######..',
      '...........',
    ],
    title: 'VEDANT.EXE',
    role: 'About · AI Builds · Contact',
    period: '',
    color: '#39e36b',
    slides: [
      {
        heading: 'Profile',
        body: "PGP in Sports Management & Gaming at Masters' Union; BBA (IINTM, GGSIPU); former Underwriting & Reinsurance Intern at Go Digit (NTPC & large industrial accounts).",
      },
      {
        heading: 'AI Builds & Gaming',
        body: "Deployed \"Aaj Kya Pehnu\" (Claude API + Vercel) and a bilingual Hindi/English Bolna voice agent for OBS/live-stream troubleshooting. Ascendant 3 Valorant player, college tournament-winning IGL, and Masters' Union IPL Auction winner.",
      },
      {
        heading: 'Connect',
        body: "Let's talk gaming, esports and sports-business marketing.",
        links: [
          { label: 'Email', href: 'mailto:vedant.mazumdar2027@mastersunion.org' },
          { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vedant-mazumdar/' },
        ],
      },
    ],
  },
]
