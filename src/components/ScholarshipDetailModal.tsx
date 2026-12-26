import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageSquare,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type { EligibilityEvaluation } from '../types/scholarship.ts';

interface ScholarshipDetailModalProps {
  evaluation: EligibilityEvaluation;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onOpenDocuments: (id: string) => void;
  onOpenFamilyCheck: (id: string) => void;
  onAskAssistant: (scholarshipName: string) => void;
}

export function ScholarshipDetailModal({
  evaluation,
  isSaved,
  onClose,
  onToggleSave,
  onOpenDocuments,
  onOpenFamilyCheck,
  onAskAssistant,
}: ScholarshipDetailModalProps) {
  const { scholarship, status, matchedReasons, missingOrUncertainReasons, failedReasons } = evaluation;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scholarship-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5 flex-wrap">
              <span>{scholarship.providerType}</span>
              <span aria-hidden="true">·</span>
              <span>{scholarship.scholarshipType}</span>
              <span aria-hidden="true">·</span>
              <span>{scholarship.verificationLabel}</span>
            </div>
            <h2
              id="scholarship-modal-title"
              className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug"
            >
              {scholarship.name}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{scholarship.provider}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {scholarship.description}
          </p>

          <dl className="grid sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Scholarship Amount</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {scholarship.amountDisplay}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Annual Family Income Limit</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {scholarship.incomeLimitDisplay}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Application Start (Typical Cycle)</dt>
              <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                {scholarship.applicationStartDisplay}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Application Last Date</dt>
              <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                {scholarship.applicationEndDisplay}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Eligible States</dt>
              <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                {scholarship.statesAllowed.join(', ')}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Education Levels</dt>
              <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                {scholarship.educationLevels.join(', ')}
              </dd>
            </div>
          </dl>

          {/* Match Evaluation Breakdown */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              {status === 'eligible' && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              {status === 'potentially_eligible' && <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
              {status === 'not_eligible' && <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
              Eligibility Match Assessment:{' '}
              {status === 'eligible'
                ? 'Eligible'
                : status === 'potentially_eligible'
                ? 'Potentially Eligible'
                : 'Not Eligible'}
            </h3>
            <ul className="space-y-1.5 text-sm">
              {failedReasons.map((r, i) => (
                <li key={`f-${i}`} className="flex items-start gap-2 text-rose-700 dark:text-rose-400">
                  <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
              {missingOrUncertainReasons.map((r, i) => (
                <li key={`m-${i}`} className="flex items-start gap-2 text-amber-700 dark:text-amber-400">
                  <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
              {matchedReasons.map((r, i) => (
                <li key={`ok-${i}`} className="flex items-start gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Criteria */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Official Eligibility Criteria
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {scholarship.eligibilityCriteriaText.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Family Policy Note */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100 mb-1">
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Family &amp; Multiple Scholarship Rule
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {scholarship.familyPolicy.summary}
            </p>
          </div>

          {/* Source & Verification */}
          <div className="flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <span className="font-medium text-slate-700 dark:text-slate-300">Data Source:</span>{' '}
              {scholarship.dataSource} · Last verified {scholarship.lastVerifiedDate}. Always confirm final
              academic-cycle dates on the official portal before applying.
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 px-6 py-4 bg-slate-50 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(scholarship.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                isSaved
                  ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDocuments(scholarship.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Document Checklist ({scholarship.documents.length})
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFamilyCheck(scholarship.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Check Family Rule
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAssistant(scholarship.name);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400 hover:border-blue-400 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              Ask AI
            </button>
          </div>
          <a
            href={scholarship.officialWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0"
          >
            Visit Official Portal
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
