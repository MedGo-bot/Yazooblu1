// src/brands/fyrrion.ts
import { BrandConfig, SocialPlatform } from '../types';

const FYRRION_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const fyrrionBrand: BrandConfig = {
  key: 'fyrrion',
  name: 'Fyrrion Cybersecurity',
  tagline: 'Zero-Trust Defense, AES-256 & TLS 1.3 Telemetry for Medical, Dental & Retail',
  description:
    'Enterprise cybersecurity engineering tailored for small and mid-sized medical practices, dental clinics, and retail operators—enforcing zero-trust segmentation, AES-256 encryption at rest, end-to-end TLS 1.3 data-in-transit protection, and real-time threat telemetry.',
  primaryChannels: FYRRION_CHANNELS,
  colors: {
    primary: '#18181B',
    secondary: '#7F1D1D',
    accent: '#EF4444',
    bg: '#0c0a0b',
  },
  palette: {
    bg: '#0c0a0b',
    cardBg: '#18181b',
    text: '#ffffff',
    accent: '#EF4444',
    secondary: '#7F1D1D',
  },
  archetype: 'Mission-Critical Threat Hunter / Zero-Trust Architect',
  posture:
    'Vigilant, stark, telemetry-driven, and grounded in command-line reality—protecting patient records (ePHI), dental imaging networks, and retail point-of-sale infrastructure before dwell time turns into breach damage.',
  lexicon: [
    'Zero-Trust Architecture',
    'AES-256 Encryption',
    'End-to-End TLS 1.3',
    'Telemetry Fidelity',
    'Attacker Dwell Time',
    'Clinical & Dental ePHI',
    'POS Network Segmentation',
  ],
  negativeConstraints:
    'Never use consumer security clichés or marketing hype ("cyber ninja", "hackers beware", "silver bullet", "unhackable"). Anchor every briefing in telemetry, encryption standards, and operational response.',
  forbiddenWords: [
    'cyber ninja',
    'hackers beware',
    'silver bullet',
    'unhackable',
    'magic shield',
  ],
  audiences: [
    'Medical Practice & Outpatient Clinic Administrators (HIPAA / ePHI)',
    'Dental Practice Owners & Multi-Site Dental Groups',
    'Small & Mid-Sized Retail Operators & POS Infrastructure Leads',
    'Healthcare & Retail IT Directors and Compliance Officers',
  ],
  sampleTopics: [
    'Why dental practices and outpatient medical clinics are prime targets for lateral ransomware movement—and how zero-trust stops it',
    'Enforcing AES-256 encryption at rest and end-to-end TLS 1.3 across clinical imaging, EHR workstations, and retail POS terminals',
    'Cutting attacker dwell time: why the future of cybersecurity depends on recognizing, deciding, and responding before damage occurs',
    'Isolating patient check-in tablets, dental sensor networks, and retail payment terminals from flat office Wi-Fi',
  ],
};
