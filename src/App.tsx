import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import heroStudentsImg from './assets/images/hero_indian_students_1798267911723.jpg';
import aboutCampusImg from './assets/images/about_education_campus_1798267912295.jpg';
import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCircle2,
  FileText,
  Globe,
  HelpCircle,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AuthView, type AuthMode } from './components/AuthView.tsx';
import { ChatWidget } from './components/ChatWidget.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { DocumentChecklistView } from './components/DocumentChecklistView.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { FamilyClaimChecker } from './components/FamilyClaimChecker.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { ScholarshipCard } from './components/ScholarshipCard.tsx';
import { ScholarshipDetailModal } from './components/ScholarshipDetailModal.tsx';
import {
  ALL_SCHOLARSHIP_CATEGORIES,
  INDIAN_STATES,
  VERIFIED_SCHOLARSHIPS,
} from './data/scholarships.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations.ts';
import { auth, testConnection } from './lib/firebase.ts';
import {
  buildEmptyProfile,
  clearChatMessages,
  createNotification,
  loadAllChecklists,
  loadChatMessages,
  loadFamilyChecks,
  loadNotifications,
  loadSavedScholarshipIds,
  loadStudentProfile,
  markAllNotificationsRead,
  markNotificationRead,
  saveChatMessage,
  saveChecklistState,
  saveFamilyCheck,
  saveStudentProfile,
  toggleSavedScholarship,
  type StoredChecklistState,
} from './services/firestoreService.ts';
import type {
  AppNotification,
  ChatMessage,
  EducationLevel,
  EligibilityEvaluation,
  FamilyClaimCheckResult,
  LanguageCode,
  ProviderType,
  ScholarshipCategory,
  StudentProfile,
} from './types/scholarship.ts';
import { calculateProfileCompletion, evaluateScholarshipEligibility } from './utils/matching.ts';

type PageRoute =
  | 'home'
  | 'finder'
  | 'family-check'
  | 'documents'
  | 'about'
  | 'dashboard'
  | 'profile'
  | 'auth';

type MatchTab = 'all' | 'eligible' | 'potentially_eligible' | 'not_eligible';

export default function App() {
  const [page, setPage] = useState<PageRoute>('home');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme state synced with <html class="dark">
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('ssf_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('ssf_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Language state
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('ssf_lang') as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const t = TRANSLATIONS[language];

  // Auth & Firestore synced user state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [checklists, setChecklists] = useState<Record<string, StoredChecklistState>>({});
  const [familyChecks, setFamilyChecks] = useState<FamilyClaimCheckResult[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Scholarship Finder filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ScholarshipCategory | 'All'>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel | 'All'>('All');
  const [selectedProvider, setSelectedProvider] = useState<ProviderType | 'All'>('All');
  const [maxIncomeFilter, setMaxIncomeFilter] = useState<string>('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'fit' | 'amount_desc' | 'name'>('fit');
  const [matchTab, setMatchTab] = useState<MatchTab>('all');
  const [showFilters, setShowFilters] = useState(true);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Detail modal, checklist target, family check target, toast
  const [activeDetail, setActiveDetail] = useState<EligibilityEvaluation | null>(null);
  const [checklistScholarshipId, setChecklistScholarshipId] = useState(VERIFIED_SCHOLARSHIPS[0].id);
  const [familyScholarshipId, setFamilyScholarshipId] = useState(VERIFIED_SCHOLARSHIPS[1].id);
  const [toast, setToast] = useState<string | null>(null);

  // Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [chatScholarshipContext, setChatScholarshipContext] = useState<string | undefined>(
    undefined
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Boot Firestore connection check
  useEffect(() => {
    testConnection();
  }, []);

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setSavedIds([]);
        setChecklists({});
        setFamilyChecks([]);
        setNotifications([]);
        setChatMessages([]);
        return;
      }

      try {
        let loadedProfile = await loadStudentProfile(nextUser.uid);
        if (!loadedProfile) {
          loadedProfile = buildEmptyProfile(
            nextUser.uid,
            nextUser.displayName || 'Student',
            nextUser.email || ''
          );
          await saveStudentProfile(nextUser.uid, loadedProfile);
          await createNotification(nextUser.uid, {
            title: 'Complete your student profile',
            message:
              'Add your state, education level, marks, and family income to unlock exact eligibility matches.',
            type: 'profile',
            read: false,
          });
        }
        setProfile(loadedProfile);
        if (loadedProfile.preferredLanguage && loadedProfile.preferredLanguage in TRANSLATIONS) {
          setLanguage(loadedProfile.preferredLanguage);
        }

        const [ids, lists, checks, notifs, chats] = await Promise.all([
          loadSavedScholarshipIds(nextUser.uid),
          loadAllChecklists(nextUser.uid),
          loadFamilyChecks(nextUser.uid),
          loadNotifications(nextUser.uid),
          loadChatMessages(nextUser.uid),
        ]);
        setSavedIds(ids);
        setChecklists(lists);
        setFamilyChecks(checks);
        setNotifications(notifs);
        setChatMessages(chats);
      } catch (err) {
        console.error('Error hydrating user data:', err);
      }
    });
    return unsubscribe;
  }, []);

  // Language switcher persisted to localStorage + profile
  const handleLanguageChange = async (lang: LanguageCode) => {
    setLanguage(lang);
    try {
      localStorage.setItem('ssf_lang', lang);
    } catch {
      // ignore
    }
    if (user && profile) {
      const updated = { ...profile, preferredLanguage: lang };
      setProfile(updated);
      await saveStudentProfile(user.uid, updated);
    }
  };

  // Evaluations across verified catalog
  const allEvaluations = useMemo(
    () => VERIFIED_SCHOLARSHIPS.map((s) => evaluateScholarshipEligibility(s, profile)),
    [profile]
  );

  // Filtered & sorted evaluations for Finder
  const filteredEvaluations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const incomeCap = maxIncomeFilter !== '' ? Number(maxIncomeFilter) : NaN;

    return allEvaluations
      .filter((ev) => {
        const s = ev.scholarship;
        if (matchTab !== 'all' && ev.status !== matchTab) return false;
        if (savedOnly && !savedIds.includes(s.id)) return false;
        if (selectedCategory !== 'All' && !s.categories.includes(selectedCategory)) return false;
        if (
          selectedState !== 'All' &&
          !s.statesAllowed.includes('All India') &&
          !s.statesAllowed.includes(selectedState)
        ) {
          return false;
        }
        if (selectedLevel !== 'All' && !s.educationLevels.includes(selectedLevel)) return false;
        if (selectedProvider !== 'All' && s.providerType !== selectedProvider) return false;
        if (!Number.isNaN(incomeCap) && s.incomeLimit !== null && s.incomeLimit > incomeCap) {
          return false;
        }
        if (q) {
          const hay = `${s.name} ${s.provider} ${s.description} ${s.scholarshipType} ${s.coursesAllowed.join(' ')} ${s.categories.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount_desc') {
          return b.scholarship.amountAnnualMax - a.scholarship.amountAnnualMax;
        }
        if (sortBy === 'name') {
          return a.scholarship.name.localeCompare(b.scholarship.name);
        }
        const rank = { eligible: 3, potentially_eligible: 2, not_eligible: 1 };
        const diff = rank[b.status] - rank[a.status];
        return diff !== 0 ? diff : b.estimatedFitCount - a.estimatedFitCount;
      });
  }, [
    allEvaluations,
    matchTab,
    savedOnly,
    savedIds,
    selectedCategory,
    selectedState,
    selectedLevel,
    selectedProvider,
    maxIncomeFilter,
    searchQuery,
    sortBy,
  ]);

  const countsByStatus = useMemo(
    () => ({
      eligible: allEvaluations.filter((e) => e.status === 'eligible').length,
      potentially_eligible: allEvaluations.filter((e) => e.status === 'potentially_eligible').length,
      not_eligible: allEvaluations.filter((e) => e.status === 'not_eligible').length,
    }),
    [allEvaluations]
  );

  const completedDocsCount = useMemo(
    () => Object.values(checklists).reduce((acc, c) => acc + c.completedDocIds.length, 0),
    [checklists]
  );

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Save/unsave scholarship
  const handleToggleSave = async (scholarshipId: string) => {
    if (!user) {
      showToast('Sign in to save scholarships to your account.');
      setAuthMode('login');
      setPage('auth');
      return;
    }
    const alreadySaved = savedIds.includes(scholarshipId);
    const nextIds = alreadySaved
      ? savedIds.filter((id) => id !== scholarshipId)
      : [...savedIds, scholarshipId];
    setSavedIds(nextIds);
    await toggleSavedScholarship(user.uid, scholarshipId, !alreadySaved);
    showToast(alreadySaved ? 'Removed from saved scholarships.' : 'Saved to your scholarships.');
  };

  // Profile save handler
  const handleSaveProfile = async (next: StudentProfile) => {
    if (!user) return;
    const finalized: StudentProfile = {
      ...next,
      profileCompletion: calculateProfileCompletion(next),
    };
    setProfile(finalized);
    setLanguage(finalized.preferredLanguage);
    await saveStudentProfile(user.uid, finalized);
    showToast('Profile saved. Scholarship matches updated.');
  };

  // Checklist update handler
  const handleUpdateChecklist = async (scholarshipId: string, next: StoredChecklistState) => {
    setChecklists((prev) => ({ ...prev, [scholarshipId]: next }));
    if (user) {
      await saveChecklistState(user.uid, scholarshipId, next);
    }
  };

  // Family claim check saver
  const handleSaveFamilyCheck = async (scholarshipId: string, result: FamilyClaimCheckResult) => {
    if (!user) return;
    const id = await saveFamilyCheck(user.uid, scholarshipId, result);
    setFamilyChecks((prev) => [{ ...result, id }, ...prev]);
    await createNotification(user.uid, {
      title: 'Family claim check logged',
      message: `${result.targetScholarshipName}: ${result.duplicateRisk}. Verify directly with the official authority.`,
      type: 'claim',
      read: false,
    });
    const refreshed = await loadNotifications(user.uid);
    setNotifications(refreshed);
  };

  // Notifications handlers
  const handleMarkAllRead = async () => {
    if (!user) return;
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsRead(user.uid, unreadIds);
  };

  const handleMarkOneRead = async (id: string) => {
    if (!user) return;
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await markNotificationRead(user.uid, id);
  };

  // Send message to server-side Gemini AI Assistant
  const handleSendChat = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      language,
      timestamp: new Date().toISOString(),
    };
    const priorHistory = chatMessages
      .filter((m) => !m.error)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);
    if (user) {
      saveChatMessage(user.uid, 'user', text, language).catch(() => {});
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          history: priorHistory,
          studentContext: {
            state: profile?.state,
            educationLevel: profile?.educationLevel,
            courseName: profile?.courseName,
            familyAnnualIncome: profile?.familyAnnualIncome,
            communityCategory: profile?.communityCategory,
            gender: profile?.gender,
            disabilityStatus: profile?.disabilityStatus,
            selectedScholarship: chatScholarshipContext,
          },
        }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content:
              'Live AI chat requires the hosted Node/Express backend and is not available on static GitHub Pages deployments. All 70 scholarships, matching filters, family rules, and PDF checklists work fully here.',
            language,
            timestamp: new Date().toISOString(),
            error: true,
          },
        ]);
        return;
      }
      const data = await response.json();
      if (!response.ok || !data.reply) {
        const errText =
          data?.error || 'Could not reach Scholarship AI Assistant. Please try again shortly.';
        setChatMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: errText,
            language,
            timestamp: new Date().toISOString(),
            error: true,
          },
        ]);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        sources: Array.isArray(data.sources) ? data.sources : [],
        language,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, aiMsg]);
      if (user) {
        saveChatMessage(user.uid, 'assistant', data.reply, language).catch(() => {});
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          content: 'Network error while reaching the AI assistant. Please check your connection.',
          language,
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = async () => {
    setChatMessages([]);
    if (user) {
      await clearChatMessages(user.uid);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setPage('home');
    showToast('Signed out successfully.');
  };

  const navigate = (nextPage: PageRoute) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks: { id: PageRoute; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'finder', label: t.navScholarships },
    { id: 'family-check', label: t.navFamilyCheck },
    { id: 'documents', label: t.navDocuments },
    { id: 'about', label: t.navAbout },
  ];

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const term = searchQuery.trim();
      setRecentSearches((prev) => [term, ...prev.filter((x) => x !== term)].slice(0, 6));
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.brand}
            </button>

            {/* Zone 2: Primary navigation links */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    page === item.id
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Primary Action + Compact Preferences */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1 text-slate-600 dark:text-slate-300">
                <Globe className="w-4 h-4 text-slate-400" />
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  aria-label="Select website language"
                  className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer pr-1"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code} className="text-slate-900 bg-white">
                      {opt.nativeLabel}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? t.lightMode : t.darkMode}
                title={isDark ? t.lightMode : t.darkMode}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  aria-label={t.notifications}
                  className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
                  )}
                </button>
              )}

              {authReady && user ? (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.navDashboard}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    navigate('auth');
                  }}
                  className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.signIn}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-2">
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                    page === item.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {user && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.navDashboard}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('profile')}
                    className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    {t.navProfile}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t.logout}
                  </button>
                </>
              )}
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    navigate('auth');
                  }}
                  className="block w-full text-center px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold mt-2"
                >
                  {t.signIn}
                </button>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 px-3">
                <Globe className="w-4 h-4 text-slate-400" />
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  aria-label="Mobile language selector"
                  className="flex-1 bg-transparent text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code} className="text-slate-900 bg-white">
                      {opt.label} ({opt.nativeLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </header>

        {/* Sub-navigation bar for signed-in student workspace */}
        {user && (page === 'dashboard' || page === 'profile') && (
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
              <div className="flex items-center gap-6 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className={`h-12 border-b-2 cursor-pointer ${
                    page === 'dashboard'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.navDashboard}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  className={`h-12 border-b-2 cursor-pointer ${
                    page === 'profile'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.navProfile}
                </button>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.logout}
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12">
          {/* HOME PAGE */}
          {page === 'home' && (
            <div className="space-y-20">
              {/* Hero Split */}
              <section className="grid lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    National, State &amp; Private Indian Scholarships
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                    {t.heroTitle}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    {t.heroSubtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('finder')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                    >
                      {t.heroPrimaryCta}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (user) {
                          navigate('dashboard');
                        } else {
                          setAuthMode('register');
                          navigate('auth');
                        }
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-slate-100 text-sm font-semibold cursor-pointer"
                    >
                      {user ? t.heroSecondaryCta : t.register}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                    <img
                      src={heroStudentsImg}
                      alt="Indian university students collaborating on laptops in a sunlit library courtyard"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </section>

              {/* Full-width 4-column verified metrics row */}
              <section className="grid sm:grid-cols-2 lg:grid-cols-4 border-y border-slate-200 dark:border-slate-800 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                {[
                  { value: `${VERIFIED_SCHOLARSHIPS.length}`, label: t.statsVerified },
                  { value: '11', label: t.statsCategories },
                  { value: '6', label: t.statsLanguages },
                  { value: '100%', label: 'Official Portal Links' },
                ].map((stat) => (
                  <div key={stat.label} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                    <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{stat.label}</p>
                  </div>
                ))}
              </section>

              {/* Core Modules */}
              <section className="space-y-8">
                <div className="max-w-2xl">
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Three tools built for accurate scholarship applications
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    Every recommendation cites its official scheme guideline, shows transparent eligibility reasons, and protects your family data.
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <button
                    type="button"
                    onClick={() => navigate('finder')}
                    className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-colors space-y-3 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Search className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      01. Smart Eligibility Finder
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Automatically separates scholarships into Eligible, Potentially Eligible, and Not Eligible with clear reasons for every rule.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('family-check')}
                    className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-colors space-y-3 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      02. Family Claim Checker
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Consent-based review of sibling limits and simultaneous scholarship rules—never requests OTPs or government passwords.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('documents')}
                    className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-colors space-y-3 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      03. Document Checklists &amp; PDF
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Track mandatory and optional certificates tailored to each scholarship and download your complete checklist as a PDF.
                    </p>
                  </button>
                </div>
              </section>

              {/* Featured Verified Scholarships */}
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                      Featured Verified Scholarships
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Direct guidelines sourced from NSP, AICTE, DST, State Portals, and verified CSR foundations.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('finder')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Browse all {VERIFIED_SCHOLARSHIPS.length} schemes
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {allEvaluations.slice(0, 4).map((ev) => (
                    <ScholarshipCard
                      key={ev.scholarship.id}
                      evaluation={ev}
                      isSaved={savedIds.includes(ev.scholarship.id)}
                      onToggleSave={handleToggleSave}
                      onViewDetails={setActiveDetail}
                      labels={{
                        save: t.save,
                        saved: t.saved,
                        viewDetails: t.viewDetails,
                        officialPortal: t.officialPortal,
                      }}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* SCHOLARSHIP FINDER PAGE */}
          {page === 'finder' && (
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                <div>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Smart Recommendation Engine
                  </p>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Indian Scholarship Finder
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {user && profile
                      ? `Matched using your profile (${profile.state || 'any state'}, ${profile.educationLevel || 'any level'}).`
                      : 'Sign in and complete your profile to see personalized Eligible / Not Eligible breakdowns.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSavedOnly((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                      savedOnly
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Saved ({savedIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFilters((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Filters
                  </button>
                </div>
              </div>

              {/* Search & Segmented Match Tabs */}
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {showFilters && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value as ScholarshipCategory | 'All')}
                      aria-label="Filter by category"
                      className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="All">{t.allCategories}</option>
                      {ALL_SCHOLARSHIP_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      aria-label="Filter by state"
                      className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="All">{t.allStates}</option>
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value as EducationLevel | 'All')}
                      aria-label="Filter by education level"
                      className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="All">{t.allLevels}</option>
                      <option value="Class 9-10">Class 9-10</option>
                      <option value="Class 11-12">Class 11-12</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="Postgraduate">Postgraduate</option>
                      <option value="PhD / Research">PhD / Research</option>
                    </select>

                    <select
                      value={selectedProvider}
                      onChange={(e) => setSelectedProvider(e.target.value as ProviderType | 'All')}
                      aria-label="Filter by provider type"
                      className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="All">Govt &amp; Private</option>
                      <option value="Central Government">Central Government</option>
                      <option value="State Government">State Government</option>
                      <option value="Private Organization">Private Organization</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="Sort scholarships"
                      className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="fit">Sort: Best Match</option>
                      <option value="amount_desc">Sort: Highest Amount</option>
                      <option value="name">Sort: Name (A–Z)</option>
                    </select>

                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={maxIncomeFilter}
                      onChange={(e) => setMaxIncomeFilter(e.target.value)}
                      placeholder="Income ceiling (INR)"
                      className="sm:col-span-2 lg:col-span-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                        setSelectedState('All');
                        setSelectedLevel('All');
                        setSelectedProvider('All');
                        setMaxIncomeFilter('');
                        setSavedOnly(false);
                        setMatchTab('all');
                      }}
                      className="px-3 py-2 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}

                {/* Segmented eligibility tabs + provider quick filters */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
                    {(
                      [
                        { id: 'all', label: `All (${allEvaluations.length})`, icon: null },
                        {
                          id: 'eligible',
                          label: `${t.eligibleTitle} (${countsByStatus.eligible})`,
                          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
                        },
                        {
                          id: 'potentially_eligible',
                          label: `${t.potentiallyTitle} (${countsByStatus.potentially_eligible})`,
                          icon: <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
                        },
                        {
                          id: 'not_eligible',
                          label: `${t.notEligibleTitle} (${countsByStatus.not_eligible})`,
                          icon: <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMatchTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          matchTab === tab.id
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {tab.icon}
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    <span>
                      Showing <strong className="text-slate-900 dark:text-white">{filteredEvaluations.length}</strong> of {allEvaluations.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setSelectedProvider(selectedProvider === 'Central Government' ? 'All' : 'Central Government')}
                      className={`hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer ${
                        selectedProvider === 'Central Government' ? 'font-semibold text-blue-600 dark:text-blue-400 underline' : ''
                      }`}
                    >
                      Central ({allEvaluations.filter((e) => e.scholarship.providerType === 'Central Government').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedProvider(selectedProvider === 'State Government' ? 'All' : 'State Government')}
                      className={`hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer ${
                        selectedProvider === 'State Government' ? 'font-semibold text-blue-600 dark:text-blue-400 underline' : ''
                      }`}
                    >
                      State ({allEvaluations.filter((e) => e.scholarship.providerType === 'State Government').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedProvider(selectedProvider === 'Private Organization' ? 'All' : 'Private Organization')}
                      className={`hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer ${
                        selectedProvider === 'Private Organization' ? 'font-semibold text-blue-600 dark:text-blue-400 underline' : ''
                      }`}
                    >
                      Private ({allEvaluations.filter((e) => e.scholarship.providerType === 'Private Organization').length})
                    </button>
                  </div>
                </div>
              </div>

              {filteredEvaluations.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    No scholarships match your current filters
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Try clearing one or more filters or switching to the All tab.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredEvaluations.map((ev) => (
                    <ScholarshipCard
                      key={ev.scholarship.id}
                      evaluation={ev}
                      isSaved={savedIds.includes(ev.scholarship.id)}
                      onToggleSave={handleToggleSave}
                      onViewDetails={setActiveDetail}
                      labels={{
                        save: t.save,
                        saved: t.saved,
                        viewDetails: t.viewDetails,
                        officialPortal: t.officialPortal,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FAMILY CLAIM CHECKER */}
          {page === 'family-check' && (
            <FamilyClaimChecker
              initialScholarshipId={familyScholarshipId}
              history={familyChecks}
              onSaveCheck={handleSaveFamilyCheck}
              isSignedIn={Boolean(user)}
              labels={{
                title: t.familyCheckTitle,
                subtitle: t.familyCheckSubtitle,
                runCheck: t.runCheck,
                consentLabel: t.consentLabel,
              }}
            />
          )}

          {/* DOCUMENT CHECKLISTS */}
          {page === 'documents' && (
            <DocumentChecklistView
              selectedScholarshipId={checklistScholarshipId}
              onSelectScholarship={setChecklistScholarshipId}
              checklists={checklists}
              onUpdateChecklist={handleUpdateChecklist}
              studentName={profile?.fullName}
              labels={{
                title: t.documentsTitle,
                downloadPdf: t.downloadPdf,
                mandatory: t.mandatory,
                optional: t.optional,
              }}
            />
          )}

          {/* ABOUT PAGE */}
          {page === 'about' && (
            <div className="space-y-12">
              <div className="grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    About ScholarPath India
                  </p>
                  <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
                    Clear, honest scholarship discovery for students across India
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    Navigating central schemes, state portals, AICTE fellowships, and private CSR scholarships shouldn&apos;t require guessing eligibility rules or risking misinformation. ScholarPath India brings official guidelines, transparent matching reasons, document checklists, and multilingual guidance into one respectful workspace.
                  </p>
                </div>
                <div className="lg:col-span-6">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                    <img
                      src={aboutCampusImg}
                      alt="Modern sunlit university atrium library in India"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 border-t border-slate-200 dark:border-slate-800 pt-10">
                <div className="space-y-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Verified Source Discipline
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    We link exclusively to official government portals (NSP, AICTE, DST, State DBT portals) and verified foundation sites, flagging seasonal dates to re-check on official notifications.
                  </p>
                </div>
                <div className="space-y-2">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Privacy &amp; Respect First
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    We never collect Aadhaar OTPs, government portal passwords, or bank PINs. Every student&apos;s profile and saved bookmarks are privately isolated under their own account.
                  </p>
                </div>
                <div className="space-y-2">
                  <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    6 Indian Languages
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Explore the portal and talk with the Scholarship AI Assistant in English, Tamil, Hindi, Telugu, Malayalam, or Kannada without losing your session.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DASHBOARD */}
          {page === 'dashboard' &&
            (user ? (
              <DashboardView
                profile={profile}
                evaluations={allEvaluations}
                savedIds={savedIds}
                notifications={notifications}
                familyChecks={familyChecks}
                completedDocsCount={completedDocsCount}
                recentSearches={recentSearches}
                onNavigate={(dest) => navigate(dest)}
                onMarkAllRead={handleMarkAllRead}
                onMarkOneRead={handleMarkOneRead}
                onViewDetails={setActiveDetail}
                onOpenChat={() => setChatOpen(true)}
                labels={{
                  welcomeBack: t.welcomeBack,
                  profileCompletion: t.profileCompletion,
                  upcomingDeadlines: t.upcomingDeadlines,
                  savedScholarships: t.savedScholarships,
                  notifications: t.notifications,
                  markAllRead: t.markAllRead,
                }}
              />
            ) : (
              <AuthView
                mode="login"
                onChangeMode={(m) => setAuthMode(m)}
                onSuccess={() => navigate('dashboard')}
              />
            ))}

          {/* PROFILE */}
          {page === 'profile' &&
            (user && profile ? (
              <ProfileView
                profile={profile}
                onSave={handleSaveProfile}
                saveLabel={t.saveProfile}
              />
            ) : (
              <AuthView
                mode="login"
                onChangeMode={(m) => setAuthMode(m)}
                onSuccess={() => navigate('profile')}
              />
            ))}

          {/* AUTH */}
          {page === 'auth' && (
            <AuthView
              mode={authMode}
              onChangeMode={setAuthMode}
              onSuccess={() => {
                showToast('Welcome to ScholarPath India.');
                navigate('dashboard');
              }}
            />
          )}
        </main>

        {/* Clean Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} ScholarPath India · Verify final deadlines on official portals.</p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://scholarships.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                National Scholarship Portal
              </a>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
              >
                About &amp; Sources
              </button>
              <button
                type="button"
                onClick={() => navigate('family-check')}
                className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
              >
                Family Rules
              </button>
            </div>
          </div>
        </footer>

        {/* Detail Modal */}
        {activeDetail && (
          <ScholarshipDetailModal
            evaluation={activeDetail}
            isSaved={savedIds.includes(activeDetail.scholarship.id)}
            onClose={() => setActiveDetail(null)}
            onToggleSave={handleToggleSave}
            onOpenDocuments={(id) => {
              setChecklistScholarshipId(id);
              navigate('documents');
            }}
            onOpenFamilyCheck={(id) => {
              setFamilyScholarshipId(id);
              navigate('family-check');
            }}
            onAskAssistant={(name) => {
              setChatScholarshipContext(name);
              setChatInitialPrompt(`Explain eligibility, documents, and family rules for ${name}.`);
              setChatOpen(true);
            }}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg"
          >
            {toast}
          </div>
        )}

        {/* Floating AI Scholarship Assistant */}
        <ChatWidget
          isOpen={chatOpen}
          onToggle={setChatOpen}
          language={language}
          onChangeLanguage={handleLanguageChange}
          messages={chatMessages}
          onSendMessage={handleSendChat}
          onClearChat={handleClearChat}
          isLoading={chatLoading}
          studentProfile={profile}
          selectedScholarshipName={chatScholarshipContext}
          initialPrompt={chatInitialPrompt}
          onConsumeInitialPrompt={() => setChatInitialPrompt(undefined)}
          labels={{
            title: t.chatbotTitle,
            placeholder: t.chatbotPlaceholder,
            clearChat: t.clearChat,
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
