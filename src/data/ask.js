// ASK.SH — the "Ask Vedant" terminal's knowledge base.
// Every answer is grounded in facts already on the site (src/data/projects.js); nothing here is invented.
// keywords: plain words match whole words (5+ letter words also match as a prefix, so "market" finds
// "marketing"); phrases with spaces match as phrases; a leading "!" marks a strong signal (weight 3).

const EMAIL = 'mazumdarvedant@gmail.com'

export const askChips = [
  { id: 'founders', label: "Why hire Vedant for Founder's Office?" },
  { id: 'playlead', label: 'Tell me about PlayLead AI' },
  { id: 'gamecraft', label: 'What is Gamecraft?' },
  { id: 'marketing', label: 'Marketing & consulting wins?' },
  { id: 'contact', label: 'How do I contact him?' },
]

export const askKb = [
  {
    id: 'founders',
    keywords: ['!founder', "!founder's", '!founders', 'founders office', 'hire', 'hiring', 'why', 'fit', 'role', 'roles', 'job', 'recruit', 'strength', 'strengths', 'generalist', 'value'],
    answer: "He works like an in-game leader: make the call, then own the result. On a case or a build he finds the real problem, picks a plan, puts something live and fixes what the scoreboard shows. Proof: Top 8 at the One8 x Masters' Union challenge, 1st Runner-Up at Pepperfry (judged by their CRO), PlayLead AI live, and Gamecraft in the Venture Initiation Program. Grounding: BBA (Delhi, 2026), an underwriting & reinsurance internship at Go Digit, and Sports Management & Gaming at Masters' Union (Class of 2027).",
  },
  {
    id: 'playlead',
    keywords: ['!playlead', 'play lead', 'admissions', 'admission', 'academy', 'academies', 'whatsapp', 'hinglish', 'lead scoring', 'leads', 'enquiries', 'assistant', 'chatbot', 'bot'],
    answer: 'PlayLead AI is an AI admissions assistant for sports academies. Parent enquiries on WhatsApp, calls and walk-ins used to wait on busy coaches; it replies instantly in English or Hinglish about programs, fees and timings across 17 sports, scores leads Hot / Warm / Cold into one pipeline and hands off to a human. It is live.',
    links: [{ label: 'Open PlayLead AI', href: 'https://playlead-ai.vercel.app' }],
  },
  {
    id: 'gamecraft',
    keywords: ['!gamecraft', 'game craft', 'cafe', 'cafes', 'café', 'venture', 'startup', 'tier 2', 'tier-2', 'talent pipeline', 'bootcamp', 'bootcamps', 'venture initiation'],
    answer: "Gamecraft is a gaming cafe chain for Tier 2 cities that people can trust: it solves finding teammates when friends are offline, and the toxicity that keeps women out of gaming cafes. The model: \"The cafe is the channel. The academy is the business. Placement is the product.\" It is running through the Venture Initiation Program at Masters' Union with Prakul Bansal and Vaibhave Pasari, early stage and actively tested.",
  },
  {
    id: 'marketing',
    keywords: ['!marketing', '!consulting', 'market', 'case', 'cases', 'competition', 'competitions', 'wins', 'win', 'gtm', 'go-to-market', 'go to market', 'strategy', 'brand', 'sponsorship'],
    answer: "One8 One Day Challenge: pitched \"The one8 Standard\", a fitness benchmark launched first with esports players, and reached the Top 8 finals. Pepperfry CX: benchmarked Pepperfry against 18-20 Delhi NCR furniture retailers across 7 touchpoints and won 1st Runner-Up, judged by Pepperfry's Chief Revenue Officer. Soultied GTM: built AI launch automation for a long-distance-couples app as a Case Union 4.0 Round 2 entry.",
  },
  {
    id: 'contact',
    keywords: ['!contact', 'email', 'mail', 'reach', 'linkedin', 'resume', 'cv', 'connect', 'message', 'touch', 'talk', 'call'],
    answer: `Email ${EMAIL}, or find him on LinkedIn at linkedin.com/in/vedant-mazumdar. His one-page resume is a PDF download. He is looking for Founder's Office and marketing roles in gaming, esports and sports.`,
    links: [
      { label: 'Email', href: `mailto:${EMAIL}` },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/vedant-mazumdar' },
      { label: 'Resume (PDF)', href: '/Vedant_Mazumdar_Resume.pdf' },
    ],
  },
  {
    id: 'gaming',
    keywords: ['!valorant', 'gaming', 'gamer', 'games', 'game', 'ascendant', 'rank', 'ranked', 'igl', 'in-game leader', 'esports', 'shot caller', 'counter-strike', 'gta'],
    answer: 'Gaming since age 5-6: GTA Vice City and Counter-Strike on his own laptop by 2nd grade. In Valorant he is Ascendant 3 and won a college tournament as the in-game leader (IGL), the one who makes the calls.',
  },
  {
    id: 'skills',
    keywords: ['!skills', '!skill', 'stack', 'tools', 'loadout', 'claude', 'vercel', 'supabase', 'shopify', 'meta ads', 'ga4', 'automation', 'make.com', 'tech'],
    answer: '14-skill loadout: GTM, Sponsorship, Case Decks, Claude Code, Vercel, Supabase, Shopify, Meta Ads, GA4, Streaming (OBS), In-Game Leader, Underwriting, Consumer Research and Automation (Make.com).',
  },
  {
    id: 'background',
    keywords: ['!education', 'study', 'studies', 'college', 'degree', 'bba', 'masters', "masters'", 'background', 'pune', 'delhi', 'gurugram', 'intern', 'internship', 'digit', 'insurance', 'underwriting', 'experience', 'work'],
    answer: "Spawned in Pune. BBA in Delhi (finished 2026). Underwriting & Reinsurance Intern, commercial lines, at Go Digit General Insurance (2025). Now studying Sports Management & Gaming at Masters' Union, Gurugram (Class of 2027).",
  },
  {
    id: 'achievements',
    keywords: ['!achievements', 'achievement', 'awards', 'award', 'won', 'olympiad', 'rmo', 'ieo', 'badminton', 'music', 'vocal', 'ipl', 'auction', 'trophy'],
    answer: "College Valorant tournament winner (IGL), Valorant Ascendant 3, Top 8 at the One8 Challenge, 1st Runner-Up at Pepperfry, International English Olympiad winner, RMO qualifier, regional gold in vocal music (Nationals), a badminton tournament win, and an IPL Auction win.",
  },
  {
    id: 'one8',
    keywords: ['!one8', 'one 8', 'fitness', 'benchmark', 'athletes'],
    answer: "One8 One Day Challenge (team of four, Team WeAte LOL): how One8 grows beyond cricket, starting with competitive gamers. They pitched \"The one8 Standard\": an 18-minute fitness test with one private score, launched first with esports players, plus esports org sponsorships and jersey sales. Reached the Top 8 and presented in the final round.",
  },
  {
    id: 'pepperfry',
    keywords: ['!pepperfry', 'furniture', 'retail', 'retailers', 'cx', 'customer experience', 'ikea'],
    answer: "Pepperfry CX: benchmarked Pepperfry against Delhi NCR furniture retailers, comparing in-store and online buying across 18-20 retailers and 7 touchpoints. Finding: Pepperfry loses the sale in the room, not on the catalog (experience index 60 vs IKEA's 82). Won 1st Runner-Up, judged by Pepperfry's Chief Revenue Officer.",
  },
  {
    id: 'agentguard',
    keywords: ['!agentguard', 'agent guard', 'guardrails', 'buildathon', 'hackathon', 'agents', 'purchase', 'ledger'],
    answer: 'AgentGuard, a 3-hour buildathon build: guardrails for an AI buying agent, whose purchases can each look safe yet add up to a costly mistake. Four fixed rules (duplicate payment, total budget, approved supplier, approval limit with split-order detection), a persistent purchase ledger, and a human approve / reject checkpoint.',
  },
  {
    id: 'soultied',
    keywords: ['!soultied', 'couples', 'long-distance', 'long distance', 'case union'],
    answer: 'Soultied GTM: AI-powered launch automation for Soultied, an app for long-distance couples ("Two seats, one room"). "A go-to-market machine that wins couples, not users", with a person approving everything. Round 2 entry for the AI & Analytics wing of Case Union 4.0: a working Python project with deck, run sheet and demo video.',
  },
  {
    id: 'sidequests',
    keywords: ['!side quests', 'side quest', 'aaj kya pehnu', 'outfit', 'outfits', 'wear', 'sur detective', 'song', 'songs', 'bollywood', 'projects', 'builds'],
    answer: 'Side quests: Aaj Kya Pehnu builds outfits from clothes you already own (it is live), and Sur Detective is a game where you guess Bollywood and English songs from short intro clips. Bigger builds: PlayLead AI, AgentGuard and Soultied GTM.',
    links: [{ label: 'Open Aaj Kya Pehnu', href: 'https://aaj-kya-pehnu.vercel.app' }],
  },
  {
    id: 'venrox',
    keywords: ['!venrox', 'youtube', 'stream', 'streams', 'streaming', 'channel', 'obs', 'live'],
    answer: 'VenroX is his gaming channel: Valorant ranked streams and variety PC games, streamed on OBS.',
    links: [{ label: 'Watch VenroX on YouTube', href: 'https://youtube.com/@VenroXlive' }],
  },
  {
    id: 'about',
    keywords: ['who', 'about', 'vedant', 'introduce', 'intro', 'yourself', 'bio', 'summary'],
    answer: 'Vedant Mazumdar builds and markets things for gaming, esports and sports. He has been gaming since he was five; now he studies the business behind it and ships working products on the side to prove the ideas. He is looking for Founder\'s Office and marketing roles.',
  },
]

export const askFallback = "No match in my files. Try asking about: Founder's Office, PlayLead AI, Gamecraft, marketing wins, Valorant, skills, background, achievements, or how to contact him."
