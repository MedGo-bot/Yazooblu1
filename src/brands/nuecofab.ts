// src/brands/nuecofab.ts
import { BrandConfig, SocialPlatform } from '../types';

const NUECOFAB_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const nuecofabBrand: BrandConfig = {
  key: 'nuecofab',
  name: 'Nuecofab',
  tagline: 'Textile-to-Biofuel Conversion, BTM Energy & Waste Software, Sodium Batteries',
  description:
    'Anaerobic digestion and biological conversion of end-of-life textile waste into biofuel and bio-feedstock, paired with commercial Behind-the-Meter (BTM) energy software, waste management software, and sodium-ion battery storage.',
  primaryChannels: NUECOFAB_CHANNELS,
  colors: {
    primary: '#064E3B',
    accent: '#10B981',
    bg: '#04130e',
  },
  palette: {
    bg: '#04130e',
    cardBg: '#081f17',
    text: '#ffffff',
    accent: '#10B981',
    secondary: '#047857',
  },
  archetype: 'Clean-Tech & Bio-Conversion Engineer / Industrial Pragmatist',
  posture:
    'Analytical, spec-driven, and operationally grounded across four clean-tech pillars: anaerobic conversion of end-of-life textile waste into biofuel and bio-feedstock, commercial Behind-the-Meter (BTM) energy management software, waste stream optimization software, and high-durability sodium-ion battery storage.',
  lexicon: [
    'Textile-to-Biofuel Conversion',
    'Anaerobic Bio-Feedstock',
    'Commercial BTM Energy Software',
    'Waste Management Software',
    'Sodium-Ion Battery Storage',
    'Virtual Power Plant (VPP)',
    'Lifecycle Duty Cycle',
  ],
  negativeConstraints:
    'Never use ungrounded greenwashing buzzwords ("save the planet", "eco-friendly", "magic green solution"). Anchor every claim in industrial throughput, energy density, and operational ROI.',
  forbiddenWords: [
    'save the planet',
    'eco-friendly',
    'greenwashing',
    'miracle fuel',
    'silver bullet',
  ],
  audiences: [
    'Commercial Fleet & Depot Operators (BTM Energy & Sodium Storage)',
    'Municipal & Industrial Waste Management Directors',
    'Textile Manufacturers & Extended Producer Responsibility (EPR) Compliance Leads',
    'Clean-Tech Infrastructure Investors & Energy Grid Planners',
  ],
  sampleTopics: [
    'Converting end-of-life textile waste into commercial biofuel and agricultural bio-feedstock via anaerobic digestion',
    'Eliminating commercial fleet peak-demand charges with Behind-the-Meter (BTM) energy software and sodium-ion battery storage',
    'Telemetry-driven waste management software: tracking textile and commercial feedstock diversion from landfill to fuel',
    'Why sodium-ion battery architecture outperforms legacy lithium in high-cycle commercial depot storage',
  ],
};
