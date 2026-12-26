import type { EligibilityEvaluation, Scholarship, StudentProfile } from '../types/scholarship.ts';

function normalizeCourse(str: string): string {
  return str.trim().toLowerCase();
}

export function evaluateScholarshipEligibility(
  scholarship: Scholarship,
  profile: Partial<StudentProfile> | null
): EligibilityEvaluation {
  const matchedReasons: string[] = [];
  const missingOrUncertainReasons: string[] = [];
  const failedReasons: string[] = [];

  if (!profile) {
    return {
      scholarship,
      status: 'potentially_eligible',
      matchedReasons: ['Open for review — sign in and complete your profile for personalized matching.'],
      missingOrUncertainReasons: ['Student profile details not yet entered.'],
      failedReasons: [],
      estimatedFitCount: 0,
    };
  }

  // 1. State / Domicile check
  if (scholarship.statesAllowed.includes('All India')) {
    matchedReasons.push('Available across all Indian states and union territories.');
  } else if (!profile.state) {
    missingOrUncertainReasons.push(`Restricted to ${scholarship.statesAllowed.join(', ')} — add your state in Profile.`);
  } else if (scholarship.statesAllowed.includes(profile.state)) {
    matchedReasons.push(`State domicile matches (${profile.state}).`);
  } else {
    failedReasons.push(`Restricted to residents of ${scholarship.statesAllowed.join(', ')} (your profile shows ${profile.state}).`);
  }

  // 2. Education level check
  if (!profile.educationLevel) {
    missingOrUncertainReasons.push(`Requires ${scholarship.educationLevels.join(' / ')} — add your education level.`);
  } else if (scholarship.educationLevels.includes(profile.educationLevel)) {
    matchedReasons.push(`Education level matches (${profile.educationLevel}).`);
  } else {
    failedReasons.push(`Target level is ${scholarship.educationLevels.join(' / ')} (your profile shows ${profile.educationLevel}).`);
  }

  // 3. Family income check
  const incomeNum = profile.familyAnnualIncome !== undefined && profile.familyAnnualIncome !== ''
    ? Number(profile.familyAnnualIncome)
    : NaN;

  if (scholarship.incomeLimit === null) {
    matchedReasons.push('No strict family annual income ceiling.');
  } else if (Number.isNaN(incomeNum)) {
    missingOrUncertainReasons.push(`Income ceiling is ${scholarship.incomeLimitDisplay} — add annual family income.`);
  } else if (incomeNum <= scholarship.incomeLimit) {
    matchedReasons.push(`Family income (₹${incomeNum.toLocaleString('en-IN')}) is within ${scholarship.incomeLimitDisplay}.`);
  } else {
    failedReasons.push(`Family income (₹${incomeNum.toLocaleString('en-IN')}) exceeds the limit of ${scholarship.incomeLimitDisplay}.`);
  }

  // 4. Community / Category check
  if (scholarship.categoriesAllowed.includes('All')) {
    matchedReasons.push('Open to all community categories.');
  } else if (!profile.communityCategory) {
    missingOrUncertainReasons.push(`Reserved for ${scholarship.categoriesAllowed.join(' / ')} — optionally specify category in Profile.`);
  } else if (scholarship.categoriesAllowed.includes(profile.communityCategory)) {
    matchedReasons.push(`Category matches (${profile.communityCategory}).`);
  } else {
    failedReasons.push(`Specifically reserved for ${scholarship.categoriesAllowed.join(' / ')} applicants.`);
  }

  // 5. Gender check
  if (scholarship.genderAllowed === 'Female') {
    if (!profile.gender || profile.gender === 'Prefer not to say') {
      missingOrUncertainReasons.push('Designated for female students — confirm gender in Profile if applicable.');
    } else if (profile.gender === 'Female') {
      matchedReasons.push('Meets girl-student eligibility criterion.');
    } else {
      failedReasons.push('This scholarship is exclusively for female students.');
    }
  }

  // 6. Disability check
  if (scholarship.disabilityRequired) {
    if (!profile.disabilityStatus) {
      missingOrUncertainReasons.push('Requires benchmark disability (40% or above) — specify in Profile if applicable.');
    } else if (profile.disabilityStatus === '40% or above (PwD)') {
      matchedReasons.push('Meets benchmark disability (40%+) criterion.');
    } else {
      failedReasons.push('Requires a benchmark disability certificate of 40% or above.');
    }
  }

  // 7. Course check
  if (!scholarship.coursesAllowed.includes('All')) {
    const course = normalizeCourse(profile.courseName || '');
    if (!course) {
      missingOrUncertainReasons.push(`Preferred streams: ${scholarship.coursesAllowed.slice(0, 4).join(', ')} — add your course name.`);
    } else {
      const courseMatches = scholarship.coursesAllowed.some((allowed) =>
        course.includes(allowed.toLowerCase()) || allowed.toLowerCase().includes(course)
      );
      if (courseMatches) {
        matchedReasons.push(`Course stream matches (${profile.courseName}).`);
      } else {
        missingOrUncertainReasons.push(`Confirm course eligibility: official scheme targets ${scholarship.coursesAllowed.slice(0, 4).join(', ')} disciplines.`);
      }
    }
  }

  // 8. Academic marks check
  if (scholarship.minPercentage12th !== undefined) {
    const m12 = profile.twelfthPercentage !== undefined && profile.twelfthPercentage !== ''
      ? Number(profile.twelfthPercentage)
      : NaN;
    if (Number.isNaN(m12)) {
      missingOrUncertainReasons.push(`Requires around ${scholarship.minPercentage12th}%+ in Class 12 — add 12th marks to verify.`);
    } else if (m12 >= scholarship.minPercentage12th) {
      matchedReasons.push(`Class 12 score (${m12}%) meets the ${scholarship.minPercentage12th}% guideline.`);
    } else {
      failedReasons.push(`Class 12 score (${m12}%) is below the typical ${scholarship.minPercentage12th}% cut-off.`);
    }
  }

  if (scholarship.minPercentage10th !== undefined) {
    const m10 = profile.tenthPercentage !== undefined && profile.tenthPercentage !== ''
      ? Number(profile.tenthPercentage)
      : NaN;
    if (Number.isNaN(m10)) {
      missingOrUncertainReasons.push(`Requires ${scholarship.minPercentage10th}%+ in Class 10 — add 10th marks to verify.`);
    } else if (m10 >= scholarship.minPercentage10th) {
      matchedReasons.push(`Class 10 score (${m10}%) meets the ${scholarship.minPercentage10th}% guideline.`);
    } else {
      failedReasons.push(`Class 10 score (${m10}%) is below the typical ${scholarship.minPercentage10th}% cut-off.`);
    }
  }

  let status: EligibilityEvaluation['status'];
  if (failedReasons.length > 0) {
    status = 'not_eligible';
  } else if (missingOrUncertainReasons.length > 0) {
    status = 'potentially_eligible';
  } else {
    status = 'eligible';
  }

  return {
    scholarship,
    status,
    matchedReasons,
    missingOrUncertainReasons,
    failedReasons,
    estimatedFitCount: matchedReasons.length,
  };
}

export function calculateProfileCompletion(profile: Partial<StudentProfile>): number {
  const fields: (keyof StudentProfile)[] = [
    'fullName',
    'email',
    'mobileNumber',
    'dateOfBirth',
    'state',
    'district',
    'educationLevel',
    'courseName',
    'collegeName',
    'currentYearOfStudy',
    'tenthPercentage',
    'twelfthPercentage',
    'familyAnnualIncome',
    'parentGuardianName',
  ];
  let filled = 0;
  for (const field of fields) {
    const val = profile[field];
    if (typeof val === 'string' && val.trim().length > 0) filled += 1;
  }
  return Math.round((filled / fields.length) * 100);
}
