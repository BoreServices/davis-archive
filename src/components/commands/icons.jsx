import {
  AudioLines,
  BadgeCheck,
  Bot,
  ChartNoAxesColumn,
  CircleHelp,
  Cog,
  Compass,
  Gamepad2,
  Gift,
  Hash,
  Image,
  Link2,
  ListMusic,
  MessageSquare,
  Music2,
  Radio,
  Search,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Ticket,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react'

const iconMap = {
  audio: AudioLines,
  audioLines: AudioLines,
  badge: BadgeCheck,
  bot: Bot,
  chart: ChartNoAxesColumn,
  cog: Cog,
  compass: Compass,
  fun: Sparkles,
  gamepad: Gamepad2,
  gift: Gift,
  hash: Hash,
  image: Image,
  link: Link2,
  music: Music2,
  radio: Radio,
  search: Search,
  shield: Shield,
  shieldAlert: ShieldAlert,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  terminal: Terminal,
  ticket: Ticket,
  userCog: UserCog,
  users: Users,
  wrench: Wrench,
}

const keywordMap = [
  [['moderat', 'punish', 'ban', 'kick'], ShieldAlert],
  [['secur', 'antinuke', 'anti', 'raid', 'automod', 'whitelist'], Shield],
  [['music', 'audio', 'sound', 'lastfm', 'lavalink'], Music2],
  [['voice', 'voicemaster'], AudioLines],
  [['role', 'nickname'], Users],
  [['ticket', 'support'], Ticket],
  [['level', 'stat', 'analytic'], ChartNoAxesColumn],
  [['social', 'feed', 'integration', 'notif'], Radio],
  [['search', 'lookup', 'information', 'info', 'utility'], Search],
  [['fun', 'game', 'roleplay'], Gamepad2],
  [['giveaway', 'price'], Gift],
  [['ticket'], Ticket],
  [['owner', 'developer'], UserCog],
  [['config', 'setting', 'setup', 'server', 'manage'], Cog],
]

/** Pick a lucide icon for a category based on its API icon key or its name. */
export function getCategoryIcon(category = {}) {
  const explicit = iconMap[category.icon]
  if (explicit) return explicit

  const haystack = `${category.id ?? ''} ${category.name ?? ''} ${category.group ?? ''}`.toLowerCase()
  for (const [keywords, Icon] of keywordMap) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return Icon
  }

  return category.group ? ListMusic : CircleHelp
}

export { Terminal, Cog, Shield, Music2, Users, Search, Sparkles, Wrench }
