/** Entertaining New Year personality quiz — not a clinical assessment. */

export const PERSONALITY_DISCLAIMER =
  "For entertainment only. This quiz is a playful New Year activity, not a psychological assessment, diagnosis, or career advice.";

export const PERSONALITY_TYPES = [
  "Dream Chaser",
  "Explorer",
  "Creator",
  "Achiever",
  "Visionary",
  "Adventurer",
] as const;

export type PersonalityType = (typeof PERSONALITY_TYPES)[number];

export type PersonalityResult = {
  type: PersonalityType;
  tagline: string;
  description: string;
  accent: string;
  scores: Record<PersonalityType, number>;
};

type ScoreMap = Partial<Record<PersonalityType, number>>;

export type QuizOption = {
  id: string;
  label: string;
  scores: ScoreMap;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "midnight",
    prompt: "When the clock hits 2027, you are most likely…",
    options: [
      {
        id: "toast",
        label: "Whispering a bold intention to the year ahead",
        scores: { "Dream Chaser": 2, Visionary: 1 },
      },
      {
        id: "dance",
        label: "Already on the dance floor with strangers-turned-friends",
        scores: { Adventurer: 2, Explorer: 1 },
      },
      {
        id: "sketch",
        label: "Sketching a wish card or playlist for the night",
        scores: { Creator: 2, "Dream Chaser": 1 },
      },
      {
        id: "plan",
        label: "Checking your goal list with a satisfied smile",
        scores: { Achiever: 2, Visionary: 1 },
      },
    ],
  },
  {
    id: "weekend",
    prompt: "A free weekend in January feels best when you…",
    options: [
      {
        id: "trail",
        label: "Take a new route, city corner, or trail",
        scores: { Explorer: 2, Adventurer: 1 },
      },
      {
        id: "studio",
        label: "Make something — write, cook, design, remix",
        scores: { Creator: 2, "Dream Chaser": 1 },
      },
      {
        id: "sprint",
        label: "Knock out a personal project milestone",
        scores: { Achiever: 2, Visionary: 1 },
      },
      {
        id: "vision",
        label: "Map a bigger picture for the year",
        scores: { Visionary: 2, "Dream Chaser": 1 },
      },
    ],
  },
  {
    id: "gift",
    prompt: "Someone gifts you a blank notebook. First page says…",
    options: [
      {
        id: "bucket",
        label: "A wild bucket list with no limits",
        scores: { Adventurer: 2, Explorer: 1 },
      },
      {
        id: "scenes",
        label: "Scenes, lyrics, doodles, half-finished ideas",
        scores: { Creator: 2, "Dream Chaser": 1 },
      },
      {
        id: "okrs",
        label: "Quarterly goals with checkboxes",
        scores: { Achiever: 2 },
      },
      {
        id: "north",
        label: "A north-star sentence for who you are becoming",
        scores: { Visionary: 2, "Dream Chaser": 1 },
      },
    ],
  },
  {
    id: "invite",
    prompt: "A friend invites you on a last-minute trip. You…",
    options: [
      {
        id: "pack",
        label: "Pack light and say yes before the calendar argues",
        scores: { Adventurer: 2, Explorer: 1 },
      },
      {
        id: "research",
        label: "Research neighborhoods and local stories first",
        scores: { Explorer: 2, Visionary: 1 },
      },
      {
        id: "capture",
        label: "Bring a camera or journal to capture the mood",
        scores: { Creator: 2, Explorer: 1 },
      },
      {
        id: "balance",
        label: "Check deadlines, then go if the timing works",
        scores: { Achiever: 2, Visionary: 1 },
      },
    ],
  },
  {
    id: "spark",
    prompt: "What sparks you most in a celebration crowd?",
    options: [
      {
        id: "stories",
        label: "Hearing someone’s surprising story",
        scores: { Explorer: 2, "Dream Chaser": 1 },
      },
      {
        id: "vibe",
        label: "The music, lights, and shared energy",
        scores: { Adventurer: 2, Creator: 1 },
      },
      {
        id: "toast",
        label: "Toasting a win you worked hard for",
        scores: { Achiever: 2, Visionary: 1 },
      },
      {
        id: "future",
        label: "Talking about what the next decade could hold",
        scores: { Visionary: 2, "Dream Chaser": 1 },
      },
    ],
  },
  {
    id: "obstacle",
    prompt: "A plan falls apart. Your instinct is to…",
    options: [
      {
        id: "pivot",
        label: "Turn the detour into a better story",
        scores: { Adventurer: 2, Creator: 1 },
      },
      {
        id: "reframe",
        label: "Redraw the vision with clearer lines",
        scores: { Visionary: 2, "Dream Chaser": 1 },
      },
      {
        id: "rebuild",
        label: "Rebuild the steps and finish what you started",
        scores: { Achiever: 2 },
      },
      {
        id: "wander",
        label: "Wander until a new possibility appears",
        scores: { Explorer: 2, "Dream Chaser": 1 },
      },
    ],
  },
  {
    id: "year-end",
    prompt: "Looking back on 2027, you hope people remember you as…",
    options: [
      {
        id: "brave",
        label: "The one who chased what mattered",
        scores: { "Dream Chaser": 2, Adventurer: 1 },
      },
      {
        id: "curious",
        label: "The curious traveler of ideas and places",
        scores: { Explorer: 2, Adventurer: 1 },
      },
      {
        id: "maker",
        label: "The maker who left something beautiful behind",
        scores: { Creator: 2, Visionary: 1 },
      },
      {
        id: "finisher",
        label: "The finisher who made progress real",
        scores: { Achiever: 2, Visionary: 1 },
      },
    ],
  },
  {
    id: "symbol",
    prompt: "Pick a 2027 symbol that feels like you:",
    options: [
      {
        id: "comet",
        label: "A comet — rare, bright, impossible to ignore",
        scores: { "Dream Chaser": 2, Visionary: 1 },
      },
      {
        id: "map",
        label: "An unfinished map — always another edge",
        scores: { Explorer: 2, Adventurer: 1 },
      },
      {
        id: "spark",
        label: "A studio spark — ideas turning into form",
        scores: { Creator: 2 },
      },
      {
        id: "summit",
        label: "A summit flag — earned, not gifted",
        scores: { Achiever: 2, Adventurer: 1 },
      },
    ],
  },
];

const RESULT_COPY: Record<
  PersonalityType,
  { tagline: string; description: string; accent: string }
> = {
  "Dream Chaser": {
    tagline: "Hope with momentum",
    description:
      "You chase what lights you up. 2027 is your year to turn soft wishes into deliberate steps — without losing the magic.",
    accent: "#FFD166",
  },
  Explorer: {
    tagline: "Curious by nature",
    description:
      "New corners, conversations, and questions pull you forward. You collect meaning by moving through the unknown.",
    accent: "#38BDF8",
  },
  Creator: {
    tagline: "Ideas into form",
    description:
      "You make the night memorable. Whether notes, visuals, or vibes — your 2027 thrives when you ship something personal.",
    accent: "#A78BFA",
  },
  Achiever: {
    tagline: "Progress is joy",
    description:
      "You love a finish line. Clarity, checkmarks, and compounding effort are how you celebrate the year ahead.",
    accent: "#34D399",
  },
  Visionary: {
    tagline: "See the bigger sky",
    description:
      "You zoom out. Patterns, purpose, and long arcs matter more than noise — and you help others see the horizon too.",
    accent: "#8B5CF6",
  },
  Adventurer: {
    tagline: "Say yes, then figure it out",
    description:
      "Energy first. You leap, laugh, and learn in motion — 2027 rewards your courage to start before you feel ready.",
    accent: "#FB7185",
  },
};

function emptyScores(): Record<PersonalityType, number> {
  return {
    "Dream Chaser": 0,
    Explorer: 0,
    Creator: 0,
    Achiever: 0,
    Visionary: 0,
    Adventurer: 0,
  };
}

/** Score answers; ties break by PERSONALITY_TYPES order. */
export function scorePersonalityQuiz(
  answers: Record<string, string>,
): PersonalityResult {
  const scores = emptyScores();

  for (const question of QUIZ_QUESTIONS) {
    const optionId = answers[question.id];
    if (!optionId) continue;
    const option = question.options.find((o) => o.id === optionId);
    if (!option) continue;
    for (const [type, pts] of Object.entries(option.scores) as [
      PersonalityType,
      number,
    ][]) {
      scores[type] += pts;
    }
  }

  let winner: PersonalityType = PERSONALITY_TYPES[0];
  let best = -1;
  for (const type of PERSONALITY_TYPES) {
    if (scores[type] > best) {
      best = scores[type];
      winner = type;
    }
  }

  const copy = RESULT_COPY[winner];
  return {
    type: winner,
    tagline: copy.tagline,
    description: copy.description,
    accent: copy.accent,
    scores,
  };
}

export function buildShareText(result: PersonalityResult): string {
  return `My HELLO 2027 personality: ${result.type} — ${result.tagline}. ${PERSONALITY_DISCLAIMER}`;
}
