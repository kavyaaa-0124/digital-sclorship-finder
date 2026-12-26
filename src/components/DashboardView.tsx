import avatarStudentImg from '../assets/images/avatar_student_default_1798267914225.jpg';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  FileText,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  AppNotification,
  EligibilityEvaluation,
  FamilyClaimCheckResult,
  StudentProfile,
} from '../types/scholarship.ts';

interface DashboardViewProps {
  profile: StudentProfile | null;
  evaluations: EligibilityEvaluation[];
  savedIds: string[];
  notifications: AppNotification[];
  familyChecks: FamilyClaimCheckResult[];
  completedDocsCount: number;
  recentSearches: string[];
  onNavigate: (page: 'finder' | 'profile' | 'documents' | 'family-check') => void;
  onMarkAllRead: () => Promise<void>;
  onMarkOneRead: (id: string) => Promise<void>;
  onViewDetails: (ev: EligibilityEvaluation) => void;
  onOpenChat: () => void;
  labels: {
    welcomeBack: string;
    profileCompletion: string;
    upcomingDeadlines: string;
    savedScholarships: string;
    notifications: string;
    markAllRead: string;
  };
}

export function DashboardView({
  profile,
  evaluations,
  savedIds,
  notifications,
  familyChecks,
  completedDocsCount,
  recentSearches,
  onNavigate,
  onMarkAllRead,
  onMarkOneRead,
  onViewDetails,
  onOpenChat,
  labels,
}: DashboardViewProps) {
  const eligible = evaluations.filter((e) => e.status === 'eligible');
  const potentially = evaluations.filter((e) => e.status === 'potentially_eligible');
  const notEligible = evaluations.filter((e) => e.status === 'not_eligible');

  const chartData = [
    { name: 'Eligible', count: eligible.length, fill: '#16a34a' },
    { name: 'Potential', count: potentially.length, fill: '#d97706' },
    { name: 'Not Eligible', count: notEligible.length, fill: '#64748b' },
  ];

  const topRecommendations = [...eligible, ...potentially].slice(0, 4);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-8">
      {/* Greeting & profile banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <img
            src={avatarStudentImg}
            alt={profile?.fullName || 'Student'}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {labels.welcomeBack}
              {profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {profile?.educationLevel || 'Education level pending'} ·{' '}
              {profile?.state || 'State pending'} ·{' '}
              {profile?.familyAnnualIncome
                ? `Income ₹${Number(profile.familyAnnualIncome).toLocaleString('en-IN')}`
                : 'Add income for tighter matches'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            Update Profile
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Ask AI Assistant
          </button>
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Eligible Schemes</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-2">
            {eligible.length}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            +{potentially.length} potentially eligible
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{labels.savedScholarships}</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-2">
            {savedIds.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Bookmarked for tracking
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{labels.profileCompletion}</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-2">
            {profile?.profileCompletion ?? 0}%
          </p>
          <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{ width: `${profile?.profileCompletion ?? 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Documents Marked Ready</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-2">
            {completedDocsCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {familyChecks.length} family policy check(s) logged
          </p>
        </div>
      </div>

      {/* Main grid: Recommendations + Chart / Notifications */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Analytics Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Scholarship Eligibility Breakdown
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {evaluations.length} verified schemes
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Recommendations */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recommended For You
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('finder')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                View all matches
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {topRecommendations.map((ev) => (
                <button
                  key={ev.scholarship.id}
                  type="button"
                  onClick={() => onViewDetails(ev)}
                  className="w-full py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {ev.scholarship.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {ev.scholarship.providerType} · {ev.scholarship.amountDisplay} ·{' '}
                      {ev.status === 'eligible' ? 'Eligible' : 'Potentially Eligible'}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Notifications, Quick Status, Recent Searches */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Status */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Readiness Overview
            </h2>
            <div className="space-y-3 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('documents')}
                className="w-full flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                  <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Document Checklist
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {completedDocsCount} ready
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('family-check')}
                className="w-full flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Family Claim Verification
                </span>
                <span className="text-xs text-amber-700 dark:text-amber-400">
                  {familyChecks.length > 0 ? 'Self-checked' : 'Not checked'}
                </span>
              </button>
              <div className="flex items-start gap-2.5 pt-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  All scholarship data includes official portal links and guideline verification dates.
                </span>
              </div>
            </div>
          </div>

          {/* Notification Center */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                {labels.notifications}
                {unreadCount > 0 && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    ({unreadCount})
                  </span>
                )}
              </h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {labels.markAllRead}
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                You are all caught up. Updates appear here when deadlines approach or profile details are incomplete.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            n.read
                              ? 'text-slate-600 dark:text-slate-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {n.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => onMarkOneRead(n.id)}
                          className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                        >
                          Read
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {recentSearches.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Recent Searches
              </h2>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {recentSearches.slice(0, 6).map((term) => (
                  <span key={term}>“{term}”</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
