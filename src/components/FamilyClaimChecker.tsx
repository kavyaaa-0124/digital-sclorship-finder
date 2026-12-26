import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  History,
  Info,
  Loader2,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { VERIFIED_SCHOLARSHIPS } from '../data/scholarships.ts';
import type { FamilyClaimCheckInput, FamilyClaimCheckResult } from '../types/scholarship.ts';

interface FamilyClaimCheckerProps {
  initialScholarshipId?: string;
  history: FamilyClaimCheckResult[];
  onSaveCheck: (scholarshipId: string, result: FamilyClaimCheckResult) => Promise<void>;
  isSignedIn: boolean;
  labels: {
    title: string;
    subtitle: string;
    runCheck: string;
    consentLabel: string;
  };
}

export function FamilyClaimChecker({
  initialScholarshipId,
  history,
  onSaveCheck,
  isSignedIn,
  labels,
}: FamilyClaimCheckerProps) {
  const [form, setForm] = useState<FamilyClaimCheckInput>({
    targetScholarshipId: initialScholarshipId || VERIFIED_SCHOLARSHIPS[1].id,
    parentGuardianName: '',
    familyIdReference: '',
    relationship: 'Father',
    familyMembersReceivingScholarships: 0,
    previouslyClaimedScholarshipName: '',
    academicYear: '2025-26',
    previousApplicationId: '',
    consentGiven: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<FamilyClaimCheckResult | null>(null);

  const selectedScholarship = VERIFIED_SCHOLARSHIPS.find((s) => s.id === form.targetScholarshipId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.consentGiven) {
      setError('Please provide explicit consent before checking family scholarship policy rules.');
      return;
    }

    const evaluateLocally = (): FamilyClaimCheckResult | null => {
      if (!selectedScholarship) return null;
      const membersCount = Math.max(0, Math.min(20, Math.floor(Number(form.familyMembersReceivingScholarships) || 0)));
      const previousName = form.previouslyClaimedScholarshipName.trim();
      const explanation: string[] = [];
      let duplicateRisk: FamilyClaimCheckResult['duplicateRisk'] = 'None Reported';
      const maxAllowed = selectedScholarship.familyPolicy.maxBeneficiariesPerFamily;

      if (previousName && previousName.toLowerCase().includes(selectedScholarship.name.split(' ')[0].toLowerCase())) {
        duplicateRisk = 'Possible Review Needed';
        explanation.push(
          `A previously claimed scholarship ("${previousName}"${form.academicYear ? `, ${form.academicYear}` : ''}) appears similar to ${selectedScholarship.name}. Official authorities typically review duplicate or overlapping claims within the same academic year.`
        );
      } else if (previousName && !selectedScholarship.familyPolicy.allowsMultipleSchemesSimultaneously) {
        duplicateRisk = 'Possible Review Needed';
        explanation.push(
          `You reported a prior/active scholarship ("${previousName}"). Under standard guidelines for ${selectedScholarship.name}, a single student usually cannot hold two government scholarships simultaneously.`
        );
      }

      if (maxAllowed !== null) {
        if (membersCount >= maxAllowed) {
          duplicateRisk = 'Check Sibling Limit Rule';
          explanation.push(
            `Official policy guideline notes a maximum of ${maxAllowed} ${maxAllowed === 1 ? 'beneficiary' : 'beneficiaries'} per family for ${selectedScholarship.name}. Confirm directly with ${selectedScholarship.familyPolicy.authorityName}.`
          );
        } else {
          explanation.push(
            `Official policy guideline notes a cap of ${maxAllowed} ${maxAllowed === 1 ? 'beneficiary' : 'beneficiaries'} per family. Your self-reported count (${membersCount}) does not indicate a breach of this cap.`
          );
        }
      } else {
        explanation.push(
          `${selectedScholarship.name} does not publish a fixed automated sibling counter API. Confirm directly with ${selectedScholarship.familyPolicy.authorityName}.`
        );
      }
      explanation.push(
        'This portal never automatically rejects a student because another family member receives a scholarship. No government login credentials or OTPs are collected.'
      );

      return {
        id: `chk_${Date.now()}`,
        targetScholarshipName: selectedScholarship.name,
        officialVerificationStatus: 'Unable to Verify Automatically',
        statusMessage: 'Unable to verify family claim – Please check with the official scholarship authority.',
        duplicateRisk,
        policySummary: selectedScholarship.familyPolicy.summary,
        explanation,
        authorityName: selectedScholarship.familyPolicy.authorityName,
        officialWebsiteUrl: selectedScholarship.officialWebsiteUrl,
        checkedAt: new Date().toISOString(),
      };
    };

    setLoading(true);
    try {
      let checkedResult: FamilyClaimCheckResult | null = null;
      try {
        const response = await fetch('/api/family-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await response.json();
          if (!response.ok) {
            setError(data?.error || 'Unable to run the family claim check right now.');
            return;
          }
          checkedResult = data as FamilyClaimCheckResult;
        }
      } catch {
        // Static host fallback below
      }

      const finalResult = checkedResult ?? evaluateLocally();
      if (!finalResult) {
        setError('Unable to evaluate the selected scholarship.');
        return;
      }
      setResult(finalResult);
      if (isSignedIn) {
        await onSaveCheck(form.targetScholarshipId, finalResult);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
            Family Policy Verification Module
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{labels.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            {labels.subtitle}
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          No government passwords or OTPs collected
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Scholarship to Check
            </label>
            <select
              value={form.targetScholarshipId}
              onChange={(e) => setForm({ ...form, targetScholarshipId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            >
              {VERIFIED_SCHOLARSHIPS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {selectedScholarship && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                Official note: {selectedScholarship.familyPolicy.summary}
              </p>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Parent / Guardian Name
              </label>
              <input
                type="text"
                value={form.parentGuardianName}
                onChange={(e) => setForm({ ...form, parentGuardianName: e.target.value })}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Relationship with Applicant
              </label>
              <select
                value={form.relationship}
                onChange={(e) =>
                  setForm({
                    ...form,
                    relationship: e.target.value as FamilyClaimCheckInput['relationship'],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Guardian">Guardian</option>
                <option value="Sibling">Sibling</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Family ID / Official Reference (optional)
              </label>
              <input
                type="text"
                value={form.familyIdReference}
                onChange={(e) => setForm({ ...form, familyIdReference: e.target.value })}
                placeholder="Only if officially issued"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Family Members Currently Receiving Scholarships
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.familyMembersReceivingScholarships}
                onChange={(e) =>
                  setForm({
                    ...form,
                    familyMembersReceivingScholarships: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Previously Claimed Scholarship Name
              </label>
              <input
                type="text"
                value={form.previouslyClaimedScholarshipName}
                onChange={(e) =>
                  setForm({ ...form, previouslyClaimedScholarshipName: e.target.value })
                }
                placeholder="Leave blank if none"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Academic Year &amp; Previous App ID (optional)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  placeholder="2025-26"
                  className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={form.previousApplicationId}
                  onChange={(e) => setForm({ ...form, previousApplicationId: e.target.value })}
                  placeholder="App ID"
                  className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consentGiven}
              onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {labels.consentLabel} Sensitive family reference IDs are not stored in permanent history.
            </span>
          </label>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
            {labels.runCheck}
          </button>
        </form>

        {/* Results & Policy Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          {result ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {result.officialVerificationStatus}
                  </p>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {result.statusMessage}
                  </h2>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-2">
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Scheme Checked:</span> {result.targetScholarshipName}
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Self-Reported Review Flag:</span>{' '}
                  {result.duplicateRisk}
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.policySummary}
                </p>
              </div>

              {result.explanation.length > 0 && (
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {result.explanation.map((line, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              {result.officialWebsiteUrl && (
                <a
                  href={result.officialWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-1"
                >
                  Verify with {result.authorityName || 'Official Authority'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                How Family Claim Checking Works
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <li>• Compares your self-reported sibling count against published scheme caps (such as AICTE Pragati&apos;s limit of two girl children per family).</li>
                <li>• Highlights potential overlap if an applicant reports holding two government scholarships simultaneously.</li>
                <li>• Never treats user-entered data as officially verified and never automatically rejects any student.</li>
                <li>• Where public live government verification APIs do not exist, clearly instructs you to confirm with the official scholarship authority.</li>
              </ul>
            </div>
          )}

          {history.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-slate-500" />
                Recent Policy Checks
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.slice(0, 5).map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.targetScholarshipName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {item.duplicateRisk} · {new Date(item.checkedAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
