import { CheckSquare, Download, ExternalLink, FileText, Square, Upload } from 'lucide-react';
import guideDocumentsImg from '../assets/images/guide_documents_desk_1798267914219.jpg';
import { VERIFIED_SCHOLARSHIPS } from '../data/scholarships.ts';
import type { StoredChecklistState } from '../services/firestoreService.ts';
import { downloadScholarshipChecklistPdf } from '../utils/pdfChecklist.ts';

interface DocumentChecklistViewProps {
  selectedScholarshipId: string;
  onSelectScholarship: (id: string) => void;
  checklists: Record<string, StoredChecklistState>;
  onUpdateChecklist: (scholarshipId: string, next: StoredChecklistState) => Promise<void>;
  studentName?: string;
  labels: {
    title: string;
    downloadPdf: string;
    mandatory: string;
    optional: string;
  };
}

export function DocumentChecklistView({
  selectedScholarshipId,
  onSelectScholarship,
  checklists,
  onUpdateChecklist,
  studentName,
  labels,
}: DocumentChecklistViewProps) {
  const scholarship =
    VERIFIED_SCHOLARSHIPS.find((s) => s.id === selectedScholarshipId) || VERIFIED_SCHOLARSHIPS[0];

  const current: StoredChecklistState = checklists[scholarship.id] || {
    completedDocIds: [],
    uploadedFileNames: {},
  };

  const mandatoryDocs = scholarship.documents.filter((d) => d.mandatory);
  const optionalDocs = scholarship.documents.filter((d) => !d.mandatory);

  const completedMandatory = mandatoryDocs.filter((d) => current.completedDocIds.includes(d.id)).length;
  const totalCompleted = scholarship.documents.filter((d) =>
    current.completedDocIds.includes(d.id)
  ).length;
  const progressPct = Math.round((totalCompleted / scholarship.documents.length) * 100);

  const toggleDoc = async (docId: string) => {
    const exists = current.completedDocIds.includes(docId);
    const nextIds = exists
      ? current.completedDocIds.filter((id) => id !== docId)
      : [...current.completedDocIds, docId];
    await onUpdateChecklist(scholarship.id, {
      ...current,
      completedDocIds: nextIds,
    });
  };

  const handleFileAttach = async (docId: string, fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const safeName = file.name.slice(0, 120);
    const nextIds = current.completedDocIds.includes(docId)
      ? current.completedDocIds
      : [...current.completedDocIds, docId];
    await onUpdateChecklist(scholarship.id, {
      completedDocIds: nextIds,
      uploadedFileNames: {
        ...current.uploadedFileNames,
        [docId]: safeName,
      },
    });
  };

  const renderSection = (title: string, docs: typeof scholarship.documents, badgeText: string) => {
    if (docs.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {badgeText} · {docs.length} items
          </span>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
          {docs.map((item) => {
            const done = current.completedDocIds.includes(item.id);
            const attached = current.uploadedFileNames[item.id];
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleDoc(item.id)}
                    aria-label={done ? `Mark ${item.name} pending` : `Mark ${item.name} ready`}
                    className="mt-0.5 text-blue-600 dark:text-blue-400 shrink-0 cursor-pointer"
                  >
                    {done ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-sm font-semibold ${
                          done
                            ? 'text-slate-500 dark:text-slate-400 line-through'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {done ? 'Ready (Self-Declared)' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {item.reason}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Accepted format: {item.acceptedFormats}
                      {attached ? ` · Attached file: ${attached}` : ''}
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-400 shrink-0 cursor-pointer self-start sm:self-center">
                  <Upload className="w-3.5 h-3.5" />
                  {attached ? 'Replace File' : 'Attach Copy'}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(e) => handleFileAttach(item.id, e.target.files)}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-12 gap-8 items-center border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Scholarship-Specific Readiness Tracker
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{labels.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            Prepare mandatory and optional certificates matching official scheme guidelines. Attach local file references for your checklist tracking—sensitive document scans are never uploaded to third-party servers.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <select
              value={scholarship.id}
              onChange={(e) => onSelectScholarship(e.target.value)}
              aria-label="Select scholarship for document checklist"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            >
              {VERIFIED_SCHOLARSHIPS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                downloadScholarshipChecklistPdf(
                  scholarship,
                  current.completedDocIds,
                  current.uploadedFileNames,
                  studentName
                )
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {labels.downloadPdf}
            </button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
            <img
              src={guideDocumentsImg}
              alt="Organized student desk with academic folders and laptop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Progress summary strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {completedMandatory} / {mandatoryDocs.length} Mandatory Ready · {totalCompleted} /{' '}
              {scholarship.documents.length} Total ({progressPct}%)
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Official source: {scholarship.dataSource}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-40 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <a
            href={scholarship.officialWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            Official Guidelines
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {renderSection('Mandatory Documents', mandatoryDocs, labels.mandatory)}
      {renderSection('Optional & Supporting Documents', optionalDocs, labels.optional)}
    </div>
  );
}
