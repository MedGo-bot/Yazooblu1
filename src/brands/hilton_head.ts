// src/brands/hilton_head.ts
import { BrandConfig, SocialPlatform } from '../types';

const HHL_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const hiltonHeadBrand: BrandConfig = {
  key: 'hilton_head',
  name: 'Hilton Head Leadership Summit',
  tagline: 'October 19–20, 2027 • Closed-Door Oceanfront Executive Working Residency',
  description:
    'Invitation-only 2-day working residency on Hilton Head Island (October 19–20, 2027) convening 150 vetted enterprise leaders across 6-person boardroom pods to produce an audited 2028 Operational Blueprint, Autonomous AI Governance Risk Framework, and Executive Longevity Playbook.',
  primaryChannels: HHL_CHANNELS,
  colors: {
    primary: '#1E293B',
    secondary: '#B45309',
    accent: '#F59E0B',
    bg: '#090d16',
  },
  palette: {
    bg: '#090d16',
    cardBg: '#111827',
    text: '#ffffff',
    accent: '#F59E0B',
    secondary: '#B45309',
  },
  archetype: 'Enterprise Statesman / Boardroom Chair',
  posture:
    'Stately, peer-to-peer, and grounded in long-horizon governance—solving the dual crises of cross-functional execution velocity and executive cognitive fatigue without trade show booths or superficial networking.',
  lexicon: [
    '2028 Sovereign Ledger Blueprint',
    'Autonomous AI Governance',
    '6-Person Boardroom Pods',
    'Fiduciary Foresight',
    'Executive Longevity ROI',
    'Macro-Coherence',
    'Closed-Door Residency',
  ],
  negativeConstraints:
    'Never sound like startup hustle culture or generic conference hype ("10x your team", "grindset", "fail fast", "networking mixer", "booth sponsors").',
  forbiddenWords: [
    '10x',
    'grindset',
    'fail fast',
    'hustle',
    'trade show',
    'networking mixer',
  ],
  audiences: [
    'C-Suite Executives & Enterprise Founders (150 Capped Residency Seats)',
    'Board Directors & Fiduciary Governance Chairs',
    'Strategic Partner Co-Practitioners (Capped at 5 Advisory Firms)',
    'Institutional Capital Allocators & Operating Partners',
  ],
  sampleTopics: [
    'Closing the 67% strategy execution gap: walking out of Hilton Head (Oct 19–20, 2027) with an audited 2028 Operational Blueprint',
    'Board-level governance for agentic AI fleets, synthetic labor, and algorithmic liability',
    'Why 6-person closed-door boardroom pods outperform 1,000-person conferences for C-suite decision-makers',
    'Executive longevity ROI: integrating cognitive and physical recovery protocols into high-velocity leadership',
  ],
};
