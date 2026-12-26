import { Bookmark, BookmarkCheck, CheckCircle2, ExternalLink, HelpCircle, XCircle } from 'lucide-react';
import type { EligibilityEvaluation } from '../types/scholarship.ts';

interface ScholarshipCardProps {
  evaluation: EligibilityEvaluation;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onViewDetails: (evaluation: EligibilityEvaluation) => void;
  labels: {
    save: string;
    saved: string;
    viewDetails: string;
    officialPortal: string;
  };
}

export function ScholarshipCard({
  evaluation,
  isSaved,
  onToggleSave,
  onViewDetails,
  labels,
}: ScholarshipCardProps) {
  const { scholarship, status, matchedReasons, missingOrUncertainReasons, failedReasons } = evaluation;

  const statusMeta =
    status === 'eligible'
      ? {
          icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />,
          label: 'Eligible',
          color: 'text-emerald-700 dark:text-emerald-400',
          reason: matchedReasons[0],
        }
      : status === 'potentially_eligible'
      ? {
          icon: <HelpCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />,
          label: 'Potentially Eligible',
          color: 'text-amber-700 dark:text-amber-400',
          reason: missingOrUncertainReasons[0] || matchedReasons[0],
        }
      : {
          icon: <XCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />,
          label: 'Not Eligible',
          color: 'text-rose-700 dark:text-rose-400',
          reason: failedReasons[0],
        };

  return (
    <article className="flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex-wrap">
            <span>{scholarship.providerType}</span>
            <span aria-hidden="true">·</span>
            <span>{scholarship.scholarshipType}</span>
            <span aria-hidden="true">·</span>
            <span className={`inline-flex items-center gap-1 ${statusMeta.color}`}>
              {statusMeta.icon}
              {statusMeta.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(scholarship.id)}
            aria-label={isSaved ? labels.saved : labels.save}
            className={`shrink-0 p-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              isSaved
                ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-1.5">
          {scholarship.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{scholarship.provider}</p>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mb-5">
          {scholarship.description}
        </p>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-y border-slate-100 dark:border-slate-800 text-sm mb-4">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Scholarship Amount</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {scholarship.amountDisplay}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Family Income Limit</dt>
            <dd className="font-medium text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
              {scholarship.incomeLimitDisplay}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Education Level</dt>
            <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
              {scholarship.educationLevels.join(', ')}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Application Window</dt>
            <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
              {scholarship.applicationEndDisplay}
            </dd>
          </div>
        </dl>

        {statusMeta.reason && (
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Why: </span>
            {statusMeta.reason}
          </p>
        )}
      </div>

      <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Verified {scholarship.lastVerifiedDate}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={scholarship.officialWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 whitespace-nowrap shrink-0"
          >
            {labels.officialPortal}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => onViewDetails(evaluation)}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {labels.viewDetails}
          </button>
        </div>
      </div>
    </article>
  );
}
