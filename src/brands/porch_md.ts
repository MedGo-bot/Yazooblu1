// src/brands/porch_md.ts
import { BrandConfig, SocialPlatform } from '../types';

const PORCH_MD_CHANNELS: SocialPlatform[] = [
  'LinkedIn',
  'Pinterest',
  'Facebook',
  'Instagram',
  'Threads',
  'X',
];

export const porchMdBrand: BrandConfig = {
  key: 'porch_md',
  name: 'PorchMD',
  tagline: 'Two-Way Patient & Physician EPR and Telemedicine Infrastructure on AWS GovCloud',
  description:
    'Bidirectional medical Electronic Patient Record (EPR) and telemedicine platform hosted on AWS GovCloud—enabling real-time clinical record exchange, asynchronous care continuity, and direct two-way communication between patients and physicians.',
  primaryChannels: PORCH_MD_CHANNELS,
  colors: {
    primary: '#1E3A8A',
    secondary: '#0284C7',
    accent: '#0EA5E9',
    bg: '#07111f',
  },
  palette: {
    bg: '#07111f',
    cardBg: '#0f1e36',
    text: '#ffffff',
    accent: '#0EA5E9',
    secondary: '#0284C7',
  },
  archetype: 'Digital Health Architect / Clinical Continuity Steward',
  posture:
    'Evidentiary, clinical, empathetic, and operationally clear—replacing fragmented, one-way legacy patient portals with bidirectional Electronic Patient Records hosted inside AWS GovCloud.',
  lexicon: [
    'Two-Way Medical EPR',
    'AWS GovCloud Infrastructure',
    'Bidirectional Clinical Telemetry',
    'Longitudinal Care Continuity',
    'Asynchronous Physician-Patient Exchange',
    'HIPAA Sovereign Compliance',
    'Zero-Friction Telemedicine',
  ],
  negativeConstraints:
    'Never sound like a generic consumer wellness app or unvetted miracle cure ("miracle detox", "biohack your doctor", "curb appeal", "instant cure"). Ground every briefing in clinical workflow accuracy, patient data sovereignty, and AWS GovCloud security.',
  forbiddenWords: [
    'miracle cure',
    'miracle detox',
    'biohack',
    'curb appeal',
    'magic pill',
  ],
  audiences: [
    'Independent Physicians, Specialists & Outpatient Medical Groups',
    'Healthcare CIOs, Clinical Operations & Telemedicine Directors',
    'Patients & Caregivers Managing Complex Longitudinal Records',
    'Health Policy, Rural Access & Digital Health Infrastructure Stakeholders',
  ],
  sampleTopics: [
    'Why legacy one-way patient portals fail clinical continuity—and how two-way Electronic Patient Records close the gap',
    'Architecting telemedicine and patient-physician messaging on AWS GovCloud for federal-grade HIPAA compliance',
    'Giving patients and physicians a single shared longitudinal record across specialist referrals and telehealth visits',
    'Reducing physician administrative inbox burnout through structured bidirectional EPR workflows',
  ],
};
