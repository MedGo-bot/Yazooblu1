// src/brands/bhw_pr.ts
import { BrandConfig, SocialPlatform } from '../types';

const BHW_PR_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const bhwPrBrand: BrandConfig = {
  key: 'bhw_pr',
  name: 'BH&W Public Relations Firm',
  tagline: 'Strategic Communications, Public Policy, Crisis Counsel & Institutional Media Relations',
  description:
    'Sacramento-headquartered strategic communications, advertising, public policy advocacy, high-stakes events, and crisis counsel operating from 500 Capitol Mall with established bureau relationships across state and national press.',
  primaryChannels: BHW_PR_CHANNELS,
  colors: {
    primary: '#0F172A',
    secondary: '#334155',
    accent: '#2563EB',
    bg: '#080c14',
  },
  palette: {
    bg: '#080c14',
    cardBg: '#0f172a',
    text: '#ffffff',
    accent: '#2563EB',
    secondary: '#334155',
  },
  archetype: 'Sovereign Strategist / Crisis Counsel',
  posture:
    'Institutional, discreet, calculated, and measured authority—architecting narrative perimeters, regulatory positioning, and public affairs strategy from Sacramento without superficial media hype.',
  lexicon: [
    'Narrative Architecture',
    'Crisis Perimeter',
    'Institutional Risk',
    'Strategic Silence',
    'Regulatory Positioning',
    'Capitol Public Affairs',
    'Asymmetric Leverage',
  ],
  negativeConstraints:
    'Never use consumer PR slang or influencer clichés ("buzz", "go viral", "PR stunts", "influencer outreach", "media blast").',
  forbiddenWords: [
    'buzz',
    'viral',
    'PR stunt',
    'influencer',
    'media blast',
    'hype',
  ],
  audiences: [
    'Corporate Boards, C-Suite Executives & General Counsel',
    'California Public Policy, Regulatory & Legislative Stakeholders',
    'Institutional Founders & Coalitions Navigating High-Stakes Scrutiny',
    'Civic Leaders & Executive Event Sponsors',
  ],
  sampleTopics: [
    'Securing the crisis perimeter before breaking scrutiny hardens into legislative or regulatory action',
    'Why strategic silence and disciplined background briefings outperform reactive press releases',
    'Navigating California regulatory and public policy narratives from 500 Capitol Mall',
    'Building durable institutional credibility with statehouse and national bureau editors',
  ],
};
