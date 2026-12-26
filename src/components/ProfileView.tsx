import { useEffect, useState } from 'react';
import avatarStudentImg from '../assets/images/avatar_student_default_1798267914225.jpg';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { INDIAN_STATES } from '../data/scholarships.ts';
import { LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { EducationLevel, LanguageCode, StudentProfile } from '../types/scholarship.ts';
import { calculateProfileCompletion } from '../utils/matching.ts';

interface ProfileViewProps {
  profile: StudentProfile;
  onSave: (next: StudentProfile) => Promise<void>;
  saveLabel: string;
}

const EDUCATION_LEVELS: EducationLevel[] = [
  'Class 9-10',
  'Class 11-12',
  'Diploma',
  'Undergraduate',
  'Postgraduate',
  'PhD / Research',
];

export function ProfileView({ profile, onSave, saveLabel }: ProfileViewProps) {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const completion = calculateProfileCompletion(form);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      await onSave({ ...form, profileCompletion: completion });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500';
  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <img
            src={avatarStudentImg}
            alt={form.fullName || 'Student portrait'}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Student Academic Profile
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {form.fullName || 'Your Profile'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Profile completion: {completion}% · Updates match results immediately
            </p>
          </div>
        </div>
        <div className="w-full sm:w-48">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
            <span>Readiness</span>
            <span>{completion}%</span>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Details */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            1. Personal &amp; Regional Details
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Student Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <input type="email" value={form.email} disabled className={`${inputClass} opacity-70`} />
            </div>
            <div>
              <label className={labelClass}>Mobile Number</label>
              <input
                type="tel"
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                placeholder="+91 98765 43210"
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Date of Birth</label>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Gender (optional)</label>
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as StudentProfile['gender'] })
                }
                className={inputClass}
              >
                <option value="">Prefer not to specify</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>State / UT</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className={inputClass}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>District</label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="e.g., Chennai, Pune, Bengaluru"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Native Language</label>
              <select
                value={form.nativeLanguage}
                onChange={(e) =>
                  setForm({ ...form, nativeLanguage: e.target.value as LanguageCode })
                }
                className={inputClass}
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Preferred Website Language</label>
              <select
                value={form.preferredLanguage}
                onChange={(e) =>
                  setForm({ ...form, preferredLanguage: e.target.value as LanguageCode })
                }
                className={inputClass}
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Academic Details */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            2. Academic Information
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Education Level</label>
              <select
                value={form.educationLevel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    educationLevel: e.target.value as StudentProfile['educationLevel'],
                  })
                }
                className={inputClass}
              >
                <option value="">Select level</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Course / Stream Name</label>
              <input
                type="text"
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                placeholder="e.g., B.Tech Computer Science, B.Sc Physics"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>College / School Name</label>
              <input
                type="text"
                value={form.collegeName}
                onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                placeholder="Recognized institution name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Current Year of Study</label>
              <input
                type="text"
                value={form.currentYearOfStudy}
                onChange={(e) => setForm({ ...form, currentYearOfStudy: e.target.value })}
                placeholder="e.g., 1st Year, 2nd Year"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>10th Mark Percentage (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={form.tenthPercentage}
                onChange={(e) => setForm({ ...form, tenthPercentage: e.target.value })}
                placeholder="e.g., 88.5"
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>12th Mark Percentage (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={form.twelfthPercentage}
                onChange={(e) => setForm({ ...form, twelfthPercentage: e.target.value })}
                placeholder="e.g., 91.2"
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Current Semester CGPA / %</label>
              <input
                type="text"
                value={form.currentCgpa}
                onChange={(e) => setForm({ ...form, currentCgpa: e.target.value })}
                placeholder="e.g., 8.4 CGPA"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* Income, Category & Guardian */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            3. Family Income, Category &amp; Guardian Details
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Family Annual Income (INR)</label>
              <input
                type="number"
                min={0}
                step="1000"
                value={form.familyAnnualIncome}
                onChange={(e) => setForm({ ...form, familyAnnualIncome: e.target.value })}
                placeholder="e.g., 240000"
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClass}>Community / Category (optional)</label>
              <select
                value={form.communityCategory}
                onChange={(e) =>
                  setForm({
                    ...form,
                    communityCategory: e.target.value as StudentProfile['communityCategory'],
                  })
                }
                className={inputClass}
              >
                <option value="">Prefer not to specify</option>
                <option value="General">General</option>
                <option value="EWS">EWS</option>
                <option value="OBC">OBC / BC / MBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="Minority">Minority</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Disability Status (optional)</label>
              <select
                value={form.disabilityStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    disabilityStatus: e.target.value as StudentProfile['disabilityStatus'],
                  })
                }
                className={inputClass}
              >
                <option value="">Not specified</option>
                <option value="None">None</option>
                <option value="40% or above (PwD)">40% or above (PwD)</option>
                <option value="Below 40%">Below 40%</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Parent / Guardian Name</label>
              <input
                type="text"
                value={form.parentGuardianName}
                onChange={(e) => setForm({ ...form, parentGuardianName: e.target.value })}
                placeholder="Guardian full name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Parent / Guardian Occupation</label>
              <input
                type="text"
                value={form.parentOccupation}
                onChange={(e) => setForm({ ...form, parentOccupation: e.target.value })}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          {savedBanner ? (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Profile saved and scholarship matches updated.
            </span>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Your profile data is stored privately under your authenticated account.
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saveLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
