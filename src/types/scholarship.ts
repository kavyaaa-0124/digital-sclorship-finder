export type LanguageCode = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn';

export type ProviderType = 'Central Government' | 'State Government' | 'Private Organization';

export type ScholarshipCategory =
  | 'Central Government'
  | 'State Government'
  | 'Merit-Based'
  | 'Need-Based'
  | 'Minority'
  | 'SC / ST / OBC'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'Private Organization'
  | 'Girl Student'
  | 'Disability';

export type EducationLevel =
  | 'Class 9-10'
  | 'Class 11-12'
  | 'Diploma'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'PhD / Research';

export type MatchStatus = 'eligible' | 'potentially_eligible' | 'not_eligible';

export interface DocumentRequirement {
  id: string;
  name: string;
  mandatory: boolean;
  reason: string;
  acceptedFormats: string;
}

export interface FamilyPolicyRule {
  maxBeneficiariesPerFamily: number | null; // null = check official scheme notification
  allowsMultipleSchemesSimultaneously: boolean;
  summary: string;
  officialVerificationAvailable: false; // Honest flag: no open public API exists for live family ID claim lookups
  authorityName: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  providerType: ProviderType;
  categories: ScholarshipCategory[];
  description: string;
  eligibilityCriteriaText: string[];
  amountDisplay: string;
  amountAnnualMin: number;
  amountAnnualMax: number;
  incomeLimit: number | null; // Annual INR; null if no strict cap or merit-only
  incomeLimitDisplay: string;
  educationLevels: EducationLevel[];
  coursesAllowed: string[]; // ['All'] or specific course keywords
  statesAllowed: string[]; // ['All India'] or specific state names
  categoriesAllowed: string[]; // ['All'] or ['SC', 'ST', 'OBC', 'Minority', 'EWS', 'General']
  minPercentage10th?: number;
  minPercentage12th?: number;
  minCgpa?: number; // out of 10
  genderAllowed: 'All' | 'Female';
  disabilityRequired: boolean;
  applicationStartDisplay: string;
  applicationEndDisplay: string;
  cycleStatus: 'Open / Seasonal' | 'Check Official Portal';
  officialWebsiteUrl: string;
  scholarshipType: string;
  dataSource: string;
  lastVerifiedDate: string;
  verificationLabel: 'Verified Official Guideline' | 'Verify Current Cycle Dates';
  documents: DocumentRequirement[];
  familyPolicy: FamilyPolicyRule;
}

export interface EligibilityEvaluation {
  scholarship: Scholarship;
  status: MatchStatus;
  matchedReasons: string[];
  missingOrUncertainReasons: string[];
  failedReasons: string[];
  estimatedFitCount: number;
}

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  dateOfBirth: string;
  gender: '' | 'Female' | 'Male' | 'Other' | 'Prefer not to say';
  state: string;
  district: string;
  nativeLanguage: LanguageCode;
  educationLevel: EducationLevel | '';
  courseName: string;
  collegeName: string;
  currentYearOfStudy: string;
  tenthPercentage: string;
  twelfthPercentage: string;
  currentCgpa: string;
  familyAnnualIncome: string;
  communityCategory: '' | 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority';
  disabilityStatus: '' | 'None' | '40% or above (PwD)' | 'Below 40%';
  parentGuardianName: string;
  parentOccupation: string;
  preferredLanguage: LanguageCode;
  profileCompletion: number;
  updatedAt?: unknown;
}

export interface DocumentProgressItem {
  checked: boolean;
  uploadedFileName?: string;
  uploadedAt?: string;
  verificationStatus: 'Pending' | 'Self-Declared Ready' | 'Needs Authority Verification';
}

export interface FamilyClaimCheckInput {
  targetScholarshipId: string;
  parentGuardianName: string;
  familyIdReference?: string;
  relationship: 'Father' | 'Mother' | 'Guardian' | 'Sibling';
  familyMembersReceivingScholarships: number;
  previouslyClaimedScholarshipName: string;
  academicYear: string;
  previousApplicationId?: string;
  consentGiven: boolean;
}

export interface FamilyClaimCheckResult {
  id: string;
  targetScholarshipName: string;
  officialVerificationStatus: 'Unable to Verify Automatically';
  statusMessage: string;
  duplicateRisk: 'None Reported' | 'Possible Review Needed' | 'Check Sibling Limit Rule';
  policySummary: string;
  explanation: string[];
  authorityName: string;
  officialWebsiteUrl: string;
  checkedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'deadline' | 'document' | 'profile' | 'claim' | 'update';
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  timestamp: string;
  sources?: { title: string; url: string }[];
  error?: boolean;
}
