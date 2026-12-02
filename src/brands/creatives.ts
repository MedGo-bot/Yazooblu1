// src/brands/creatives.ts
import { BrandConfig, SocialPlatform } from '../types';

const CREATIVES_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const creativesBrand: BrandConfig = {
  key: 'creatives',
  name: 'The International Consortium of Creatives',
  tagline: 'Member-Focused Creative Guild, Artist Grants & Global Project Commissioning',
  description:
    'International member-focused creative guild and funding platform uniting multidisciplinary artists, visual directors, writers, and designers—providing direct grant access, institutional commissioning, and cross-border editorial syndication.',
  primaryChannels: CREATIVES_CHANNELS,
  colors: {
    primary: '#312E81',
    secondary: '#4338CA',
    accent: '#8B5CF6',
    bg: '#0c0b1d',
  },
  palette: {
    bg: '#0c0b1d',
    cardBg: '#161433',
    text: '#ffffff',
    accent: '#8B5CF6',
    secondary: '#4338CA',
  },
  archetype: 'Kinetic Cultural Architect / Creative Guild Steward',
  posture:
    'Fluid, bold, internationally conscious, and multidisciplinary—championing creative equity, direct grant capital, and institutional project hiring without extractive agency middlemen.',
  lexicon: [
    'Creative Guild Stewardship',
    'Direct Artist Grants',
    'Institutional Commissioning',
    'Cross-Disciplinary Syntax',
    'Spatial Rhythm',
    'Creative Equity',
    'Global Syndication',
  ],
  negativeConstraints:
    'Never use commercial agency buzzwords or gig-economy clichés ("growth hacking", "content creator", "design hacks", "exposure bucks", "hustle").',
  forbiddenWords: [
    'growth hacking',
    'content creator',
    'design hacks',
    'for exposure',
    'gig hustle',
  ],
  audiences: [
    'Independent Visual Artists, Designers & Multidisciplinary Guild Members',
    'Creative Directors, Editorial Photographers & Documentary Filmmakers',
    'Cultural Foundations, Arts Grant Committees & Institutional Patrons',
    'Enterprise & Civic Commissioners Hiring Vetted Creative Talent',
  ],
  sampleTopics: [
    'Why member-governed creative guilds and direct artist grants outperform transactional gig marketplaces',
    'Structuring fair intellectual property and commissioning agreements for multidisciplinary visual directors',
    'Cross-border cultural collaboration: connecting independent artists with institutional grants and funded residencies',
    'Elevating visual craft: why fine-art discipline and narrative depth win over disposable algorithmic content',
  ],
};
