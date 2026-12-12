export type Platform = "instagram" | "facebook";

export type ParsedProfile = {
  platform: Platform;
  handle: string;
  url: string;
};

export type CategoryScore = {
  key: string;
  label: string;
  score: number;
  summary: string;
};

export type Severity = "critical" | "high" | "medium";

export type Issue = {
  title: string;
  severity: Severity;
  why: string;
  fix: string;
};

export type QuickWin = { title: string; minutes: number; detail: string };

export type PlanWeek = { week: number; focus: string; tasks: string[] };

export type AuditReport = {
  profile: ParsedProfile;
  overall: number;
  grade: string;
  headline: string;
  categories: CategoryScore[];
  issues: Issue[];
  audience: {
    likelyAudience: string;
    mismatch: string;
    contentAngles: string[];
  };
  quickWins: QuickWin[];
  plan: PlanWeek[];
};

const RESERVED_PATHS = new Set([
  "p",
  "reel",
  "reels",
  "stories",
  "explore",
  "accounts",
  "profile.php",
  "pages",
  "groups",
  "watch",
  "share",
  "people",
]);

/**
 * Parses an Instagram profile or Facebook Page URL (or @handle) into a profile.
 * Returns an error string when the input can't be understood.
 */
export function parseProfileUrl(
  input: string,
): { ok: true; profile: ParsedProfile } | { ok: false; error: string } {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "Paste an Instagram or Facebook link." };

  if (/^@[\w.]{1,30}$/.test(raw)) {
    const handle = raw.slice(1).toLowerCase();
    return {
      ok: true,
      profile: { platform: "instagram", handle, url: `https://www.instagram.com/${handle}/` },
    };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { ok: false, error: "That doesn't look like a valid link." };
  }

  const host = url.hostname.replace(/^(www\.|m\.|web\.)/, "").toLowerCase();
  let platform: Platform;
  if (host === "instagram.com" || host === "instagr.am") platform = "instagram";
  else if (host === "facebook.com" || host === "fb.com" || host === "fb.me") platform = "facebook";
  else return { ok: false, error: "Only Instagram and Facebook links are supported right now." };

  const segments = url.pathname.split("/").filter(Boolean);
  let handle = segments[0] ?? "";

  if (platform === "facebook" && handle === "profile.php") {
    const id = url.searchParams.get("id");
    if (id) handle = id;
  } else if (RESERVED_PATHS.has(handle.toLowerCase())) {
    return {
      ok: false,
      error:
        platform === "instagram"
          ? "Paste a profile link (instagram.com/yourhandle), not a post or reel."
          : "Paste a Page link (facebook.com/yourpage), not a post or group.",
    };
  }

  handle = decodeURIComponent(handle).replace(/^@/, "");
  if (!handle || !/^[\w.\-]{1,50}$/.test(handle)) {
    return { ok: false, error: "We couldn't find a profile name in that link." };
  }

  const clean =
    platform === "instagram"
      ? `https://www.instagram.com/${handle}/`
      : `https://www.facebook.com/${handle}`;

  return { ok: true, profile: { platform, handle: handle.toLowerCase(), url: clean } };
}

/** Small deterministic PRNG so the same profile always gets the same report. */
function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function range(rand: () => number, min: number, max: number) {
  return Math.round(min + rand() * (max - min));
}

function pick<T>(rand: () => number, items: T[], count: number): T[] {
  const copy = [...items];
  const out: T[] = [];
  while (out.length < count && copy.length) {
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return out;
}

function gradeFor(score: number) {
  if (score >= 85) return "A";
  if (score >= 72) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

function summaryFor(score: number, good: string, ok: string, bad: string) {
  if (score >= 75) return good;
  if (score >= 55) return ok;
  return bad;
}

type Niche = { name: string; audience: string; angles: string[] };

const NICHES: { match: RegExp; niche: Niche }[] = [
  {
    match: /(fit|gym|yoga|coach|train|health|wellness)/,
    niche: {
      name: "fitness & wellness",
      audience: "25–40 year-olds trying to build consistent habits who need simple, credible guidance",
      angles: ["Myth vs. fact carousels", "30-second form-check reels", "Client transformation stories", "\"What I eat in a day\" with real numbers"],
    },
  },
  {
    match: /(food|eat|cafe|kitchen|bake|chef|restaurant|pizza|coffee)/,
    niche: {
      name: "food & hospitality",
      audience: "local diners and food lovers within 15 km who decide where to eat on their phones",
      angles: ["Behind-the-pass prep reels", "Menu item origin stories", "Staff and regulars spotlights", "Limited-time offer countdowns"],
    },
  },
  {
    match: /(shop|store|boutique|wear|style|fashion|beauty|skin|makeup|hair)/,
    niche: {
      name: "retail & beauty",
      audience: "style-conscious 18–35 shoppers who buy after seeing a product used by real people",
      angles: ["Try-on and before/after reels", "\"3 ways to wear it\" carousels", "Customer UGC reposts", "Honest product comparisons"],
    },
  },
  {
    match: /(photo|studio|design|art|creative|media|film)/,
    niche: {
      name: "creative services",
      audience: "small business owners and couples looking to hire a creative they can trust",
      angles: ["Process timelapses", "Before/after edits", "Pricing and package explainers", "Client testimonial clips"],
    },
  },
  {
    match: /(tech|dev|code|ai|digital|agency|marketing|consult|solutions)/,
    niche: {
      name: "B2B & professional services",
      audience: "founders and managers looking for practical expertise they can apply today",
      angles: ["Teardown carousels of common mistakes", "Short case studies with numbers", "Tool and template giveaways", "Founder POV talking-head reels"],
    },
  },
];

const DEFAULT_NICHE: Niche = {
  name: "personal brand / small business",
  audience: "followers who discovered you through friends or local search and want to know what you offer",
  angles: ["Who you are and who you help (pinned intro)", "FAQ answered in 30-second reels", "Behind-the-scenes of your week", "Customer or community spotlights"],
};

function detectNiche(handle: string): Niche {
  return NICHES.find((n) => n.match.test(handle))?.niche ?? DEFAULT_NICHE;
}

const ISSUE_LIBRARY: (Issue & { category: string })[] = [
  {
    category: "branding",
    title: "Bio doesn't say who you help or what you offer",
    severity: "critical",
    why: "Visitors decide in about 3 seconds whether to follow. A vague bio loses most profile visits.",
    fix: "Rewrite line one as \"I help [who] get [result]\" and end with one clear call to action.",
  },
  {
    category: "branding",
    title: "Inconsistent visual identity across the grid",
    severity: "medium",
    why: "Mixed fonts, filters and colors make the profile feel unprofessional and hard to recognize in feeds.",
    fix: "Pick 2 brand colors and 1 font, and build 3 reusable post templates.",
  },
  {
    category: "content",
    title: "Posting rhythm is irregular",
    severity: "high",
    why: "Algorithms reward consistency; long gaps reset your reach and followers forget you.",
    fix: "Commit to 3 posts per week on fixed days and batch-create them once a week.",
  },
  {
    category: "content",
    title: "Too few short-form videos",
    severity: "critical",
    why: "Reels and short videos get the most non-follower reach, which is how accounts grow.",
    fix: "Make at least 2 of every 3 posts a 15–30 second vertical video with a hook in the first second.",
  },
  {
    category: "engagement",
    title: "Captions end without a question or prompt",
    severity: "high",
    why: "Posts without a prompt get far fewer comments, which suppresses distribution.",
    fix: "End every caption with a specific question or a \"save this for later\" prompt.",
  },
  {
    category: "engagement",
    title: "Comments and DMs aren't answered quickly",
    severity: "medium",
    why: "Replies in the first hour signal an active conversation and boost the post.",
    fix: "Block 15 minutes after each post to reply to every comment.",
  },
  {
    category: "discoverability",
    title: "No keywords in name field or captions",
    severity: "high",
    why: "Instagram and Facebook search index your name field and captions, not just hashtags.",
    fix: "Add your main keyword to the name field (e.g. \"Ada | Lagos Wedding Photographer\").",
  },
  {
    category: "discoverability",
    title: "Hashtags are too broad or missing",
    severity: "medium",
    why: "Huge hashtags bury your posts within seconds; niche tags reach people who actually care.",
    fix: "Use 3–5 niche and local hashtags with 10k–500k posts each.",
  },
  {
    category: "audience",
    title: "Content speaks to everyone, so it resonates with no one",
    severity: "critical",
    why: "Without a defined audience, followers don't convert into customers or loyal fans.",
    fix: "Write down one ideal follower and make every post answer a question they actually have.",
  },
  {
    category: "audience",
    title: "No clear path from follower to customer",
    severity: "high",
    why: "Attention without a next step doesn't turn into leads or sales.",
    fix: "Add a link-in-bio page with one primary offer and mention it in every 3rd post.",
  },
];

export function analyzeProfile(profile: ParsedProfile): AuditReport {
  const rand = seededRandom(`${profile.platform}:${profile.handle}`);
  const niche = detectNiche(profile.handle);
  const isIG = profile.platform === "instagram";
  const platformName = isIG ? "Instagram" : "Facebook";

  const categories: CategoryScore[] = [
    {
      key: "branding",
      label: "Branding",
      score: range(rand, 40, 90),
      summary: "",
    },
    { key: "content", label: "Content", score: range(rand, 35, 85), summary: "" },
    { key: "engagement", label: "Engagement", score: range(rand, 30, 80), summary: "" },
    { key: "discoverability", label: "Discoverability", score: range(rand, 30, 85), summary: "" },
    { key: "audience", label: "Audience Fit", score: range(rand, 35, 85), summary: "" },
  ];

  const summaries: Record<string, [string, string, string]> = {
    branding: [
      "Profile looks cohesive and communicates value quickly.",
      "Recognizable, but the value proposition could be sharper.",
      "First impression is unclear — visitors won't know why to follow.",
    ],
    content: [
      "Strong format mix and a steady rhythm.",
      "Decent posts, but format and frequency hold reach back.",
      "Content is sporadic and relies on low-reach formats.",
    ],
    engagement: [
      "Healthy conversation around posts.",
      "Some interaction, but few prompts to start conversations.",
      "Followers are passive — posts rarely spark replies.",
    ],
    discoverability: [
      "Well optimized for search and recommendations.",
      "Findable, but missing easy keyword and hashtag wins.",
      "Hard to find for anyone who doesn't already know you.",
    ],
    audience: [
      "Content is clearly aimed at a defined audience.",
      "Audience is loosely defined; messaging drifts.",
      "No clear target follower — growth won't convert.",
    ],
  };

  for (const c of categories) {
    const [g, o, b] = summaries[c.key];
    c.summary = summaryFor(c.score, g, o, b);
  }

  const overall = Math.round(
    categories.reduce((sum, c) => sum + c.score, 0) / categories.length,
  );

  // Weakest categories produce the most issues; ranked by severity then category score.
  const scoreOf = (key: string) => categories.find((c) => c.key === key)!.score;
  const severityRank: Record<Severity, number> = { critical: 0, high: 1, medium: 2 };
  const issues = ISSUE_LIBRARY.filter((i) => scoreOf(i.category) < 75 || i.severity === "critical")
    .sort(
      (a, b) =>
        severityRank[a.severity] - severityRank[b.severity] ||
        scoreOf(a.category) - scoreOf(b.category),
    )
    .slice(0, 6)
    .map(({ category: _category, ...issue }) => issue);

  const weakest = [...categories].sort((a, b) => a.score - b.score);

  const quickWinPool: QuickWin[] = [
    { title: "Rewrite your bio", minutes: 10, detail: "Who you help + what result + one call to action." },
    { title: "Add a keyword to your name field", minutes: 5, detail: `Makes you show up in ${platformName} search.` },
    { title: "Pin your 3 best posts", minutes: 5, detail: "Choose ones that explain what you do and show proof." },
    { title: "Set up a link-in-bio page", minutes: 20, detail: "One primary offer at the top, nothing else above the fold." },
    { title: "Reply to every unanswered comment", minutes: 15, detail: "Revives older posts and signals an active account." },
    { title: "Create a saved-replies list", minutes: 10, detail: "Answer common DMs in seconds." },
    { title: isIG ? "Organize Story Highlights" : "Complete your Page info", minutes: 20, detail: isIG ? "About, Services, Reviews, FAQ — with matching covers." : "Hours, category, services and contact button filled in." },
  ];

  return {
    profile,
    overall,
    grade: gradeFor(overall),
    headline:
      overall >= 72
        ? `@${profile.handle} has a solid foundation — a few targeted fixes can unlock real growth.`
        : overall >= 55
          ? `@${profile.handle} is doing some things right, but ${weakest[0].label.toLowerCase()} and ${weakest[1].label.toLowerCase()} are holding it back.`
          : `@${profile.handle} needs structural fixes before more posting will pay off.`,
    categories,
    issues,
    audience: {
      likelyAudience: `Looks like a ${niche.name} account. Your best-fit audience: ${niche.audience}.`,
      mismatch:
        scoreOf("audience") >= 70
          ? "Your content mostly matches this audience — keep doubling down on what they save and share."
          : "Your current posts mix topics for different audiences. Narrow down so the right people instantly recognize the account is for them.",
      contentAngles: niche.angles,
    },
    quickWins: pick(rand, quickWinPool, 5).sort((a, b) => a.minutes - b.minutes),
    plan: [
      {
        week: 1,
        focus: "Fix the foundation",
        tasks: [
          "Rewrite bio and name field with your main keyword",
          isIG ? "Create 4 Story Highlights with branded covers" : "Complete every section of your Page info",
          "Define your one ideal follower in a single sentence",
        ],
      },
      {
        week: 2,
        focus: `Improve ${weakest[0].label.toLowerCase()}`,
        tasks: [
          "Build 3 reusable post templates in your brand colors",
          "Publish 3 posts using the content angles above",
          "End every caption with a question",
        ],
      },
      {
        week: 3,
        focus: "Lean into short video",
        tasks: [
          "Post 2 short vertical videos with a strong first-second hook",
          "Reply to every comment within an hour of posting",
          "Test 5 niche hashtags and note which bring new followers",
        ],
      },
      {
        week: 4,
        focus: "Convert attention",
        tasks: [
          "Launch one clear offer and link it in your bio",
          "Share a testimonial or result as social proof",
          "Review insights: double down on your top 3 posts' format",
        ],
      },
    ],
  };
}
