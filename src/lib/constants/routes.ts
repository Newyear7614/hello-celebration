/** Public navigation and feature routes. */
export const ROUTES = {
  home: "/",
  countdown: "/countdown",
  world: "/world",
  memories: "/memories",
  wishStudio: "/wish-studio",
  resolutions: "/resolutions",
  party: "/party",
  wishWall: "/wish-wall",
  timeCapsule: "/time-capsule",
  personality: "/personality",
  fireworks: "/fireworks",
  sound: "/sound",
  login: "/auth/login",
  register: "/auth/register",
  profile: "/profile",
  admin: "/admin",
} as const;

export const NAV_LINKS = [
  { href: ROUTES.home, label: "Home" },
  { href: ROUTES.countdown, label: "Countdown" },
  { href: ROUTES.world, label: "World Celebration" },
  { href: ROUTES.memories, label: "Memory Lane" },
  { href: ROUTES.wishStudio, label: "Wish Studio" },
  { href: ROUTES.resolutions, label: "Resolution Hub" },
  { href: ROUTES.party, label: "Virtual Party" },
] as const;
