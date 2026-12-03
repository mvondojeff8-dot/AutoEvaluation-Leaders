import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { HistoryLockGate } from './components/HistoryLockGate';
import { HistoryView } from './components/HistoryView';
import { IntroSection } from './components/IntroSection';
import {
  QuestionnaireView,
  SavedLeaderOption,
  SectionKey,
} from './components/QuestionnaireView';
import { CloudSaveStatus, ResultsView } from './components/ResultsView';
import { AppView, TopBar } from './components/TopBar';
import { computeEvaluation } from './data/evaluationData';
import { auth, googleProvider } from './firebase';
import {
  deleteEvaluationFromFirestore,
  formatFirestoreQuotaNotice,
  saveEvaluationToFirestore,
  subscribeToEvaluations,
} from './services/evaluationService';
import { CompletedEvaluation, RespondentProfile } from './types/evaluation';

const STORAGE_KEYS = {
  DRAFT_PROFILE: 'bilan_spirituel_draft_profile_v2',
  DRAFT_ANSWERS: 'bilan_spirituel_draft_answers_v3',
  DRAFT_OPEN: 'bilan_spirituel_draft_open_v2',
  HISTORY: 'bilan_spirituel_history_v1',
  LEADERS: 'bilan_spirituel_leaders_v1',
};

const DEFAULT_PROFILE: RespondentProfile = {
  fullName: '',
  year: '2026',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialViewFromUrl(): AppView {
  try {
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const vue = (params.get('vue') || params.get('view') || '').toLowerCase();
    if (
      hash === '#historique' ||
      hash === '#history' ||
      vue === 'historique' ||
      vue === 'history'
    ) {
      return 'history';
    }
  } catch {
    // Ignore URL parse errors
  }
  return 'intro';
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(getInitialViewFromUrl);
  const [initialScrollSection, setInitialScrollSection] = useState<SectionKey | null>(null);
  const [isHistoryUnlocked, setIsHistoryUnlocked] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      if (getInitialViewFromUrl() === 'history') {
        setCurrentView('history');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Firebase Auth & Firestore state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudEvaluations, setCloudEvaluations] = useState<CompletedEvaluation[]>([]);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudSaveStatus, setCloudSaveStatus] = useState<CloudSaveStatus>('idle');
  const [cloudSaveError, setCloudSaveError] = useState<string | null>(null);

  const [profile, setProfile] = useState<RespondentProfile>(() =>
    readStorage<RespondentProfile>(STORAGE_KEYS.DRAFT_PROFILE, DEFAULT_PROFILE)
  );
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.DRAFT_ANSWERS, {})
  );
  const [openResponses, setOpenResponses] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.DRAFT_OPEN, {})
  );
  const [localHistory, setLocalHistory] = useState<CompletedEvaluation[]>(() =>
    readStorage<CompletedEvaluation[]>(STORAGE_KEYS.HISTORY, [])
  );
  const [savedLeaders, setSavedLeaders] = useState<SavedLeaderOption[]>(() =>
    readStorage<SavedLeaderOption[]>(STORAGE_KEYS.LEADERS, [])
  );

  const [activeResult, setActiveResult] = useState<CompletedEvaluation | null>(null);
  const [autoExportPending, setAutoExportPending] = useState(false);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (!user) {
        setCloudEvaluations([]);
        setCloudError(null);
      }
    });
    return () => unsub();
  }, []);

  // Firestore real-time listener (only when auth is ready and user is authenticated)
  useEffect(() => {
    if (!authReady || !currentUser) return;

    const unsub = subscribeToEvaluations(
      currentUser,
      (items) => {
        setCloudEvaluations(items);
        setCloudError(null);
      },
      (err) => {
        const quotaMsg = formatFirestoreQuotaNotice(err);
        const detail = err instanceof Error ? err.message : String(err);
        setCloudError(
          quotaMsg ||
            `Erreur de lecture Firestore : ${detail}`
        );
      }
    );

    return () => unsub();
  }, [authReady, currentUser]);

  // Persist drafts & local history
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.DRAFT_PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.DRAFT_ANSWERS, JSON.stringify(answers));
    } catch {
      // Ignore
    }
  }, [answers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.DRAFT_OPEN, JSON.stringify(openResponses));
    } catch {
      // Ignore
    }
  }, [openResponses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(localHistory));
    } catch {
      // Ignore
    }
  }, [localHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.LEADERS, JSON.stringify(savedLeaders));
    } catch {
      // Ignore
    }
  }, [savedLeaders]);

  // Combined view of evaluations: Firestore records + any local-only records
  const mergedHistory = useMemo(() => {
    if (!currentUser) return localHistory;
    const cloudIds = new Set(cloudEvaluations.map((ev) => ev.id));
    const localOnly = localHistory.filter((ev) => !cloudIds.has(ev.id));
    return [...cloudEvaluations, ...localOnly].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }, [currentUser, cloudEvaluations, localHistory]);

  const scrollInstantTop = () => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  const handleNavigate = (view: AppView) => {
    setInitialScrollSection(null);
    setCurrentView(view);
    try {
      const targetUrl =
        view === 'history'
          ? `${window.location.pathname}${window.location.search}#historique`
          : `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', targetUrl);
    } catch {
      // Ignore history API errors
    }
    scrollInstantTop();
  };

  const handleInitialScrollHandled = useCallback(() => {
    setInitialScrollSection(null);
  }, []);

  const handleStartNewEvaluation = () => {
    setProfile({ ...DEFAULT_PROFILE });
    setAnswers({});
    setOpenResponses({});
    setAutoExportPending(false);
    setCloudSaveStatus('idle');
    setCloudSaveError(null);
    setIsHistoryUnlocked(false);
    setInitialScrollSection(null);
    setCurrentView('form');
    scrollInstantTop();
  };

  const handleSelectAnswer = (questionCode: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionCode]: optionId }));
  };

  const handleUpdateOpenResponse = (code: string, value: string) => {
    setOpenResponses((prev) => ({ ...prev, [code]: value }));
  };

  const handleAddSavedLeader = (leader: SavedLeaderOption) => {
    setSavedLeaders((prev) => {
      const filtered = prev.filter(
        (item) => item.name.toLowerCase() !== leader.name.toLowerCase()
      );
      return [...filtered, leader].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    });
  };

  const handleRemoveSavedLeader = (name: string) => {
    setSavedLeaders((prev) => prev.filter((item) => item.name !== name));
  };

  const persistEvaluationToCloud = useCallback(
    async (evaluation: CompletedEvaluation, userOverride?: User | null) => {
      const targetUser = userOverride !== undefined ? userOverride : currentUser;

      setCloudSaveStatus('saving');
      setCloudSaveError(null);
      try {
        await saveEvaluationToFirestore(evaluation, targetUser);
        setCloudSaveStatus('saved');
      } catch (err) {
        const quotaMsg = formatFirestoreQuotaNotice(err);
        const detail = err instanceof Error ? err.message : String(err);
        setCloudSaveStatus('error');
        setCloudSaveError(
          quotaMsg ||
            `Erreur Firestore lors de l'enregistrement : ${detail}`
        );
      }
    },
    [currentUser]
  );

  const handleSubmitEvaluation = () => {
    const completed = computeEvaluation(profile, answers, openResponses);
    setLocalHistory((prev) => {
      const next = [completed, ...prev];
      try {
        window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setActiveResult(completed);
    setAutoExportPending(true);
    setProfile({ ...DEFAULT_PROFILE });
    setAnswers({});
    setOpenResponses({});
    setCurrentView('results');
    scrollInstantTop();

    void persistEvaluationToCloud(completed, currentUser);
  };

  const handleSignInGoogle = async () => {
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        setCloudError(
          `Domaine non autorisé dans Firebase Auth (${window.location.hostname}). Ajoutez-le dans Firebase Console > Authentication > Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setCloudError(
          "Fenêtre de connexion bloquée par le navigateur. Ouvrez l'application dans un onglet normal ou autorisez les pop-ups."
        );
      } else {
        setCloudError(
          `Connexion Google annulée ou bloquée${code ? ` (${code})` : ''}.`
        );
      }
    }
  };

  const handleSignOutGoogle = async () => {
    await signOut(auth);
  };

  const handleAutoExportHandled = useCallback(() => {
    setAutoExportPending(false);
  }, []);

  const handleViewHistoryEvaluation = (evaluation: CompletedEvaluation) => {
    setActiveResult(evaluation);
    setAutoExportPending(false);
    setCloudSaveStatus(
      cloudEvaluations.some((ev) => ev.id === evaluation.id) ? 'saved' : 'idle'
    );
    setCurrentView('results');
    scrollInstantTop();
  };

  const handleDeleteEvaluation = async (id: string) => {
    setLocalHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentUser && cloudEvaluations.some((ev) => ev.id === id)) {
      try {
        await deleteEvaluationFromFirestore(id);
      } catch (err) {
        const quotaMsg = formatFirestoreQuotaNotice(err);
        setCloudError(quotaMsg || 'Suppression refusée dans la base de données.');
      }
    }
    if (activeResult?.id === id) {
      setActiveResult(null);
      if (currentView === 'results') {
        setCurrentView('history');
      }
    }
  };

  const handleClearLocalHistory = () => {
    setLocalHistory([]);
    setActiveResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        currentView={currentView}
        historyCount={mergedHistory.length}
        isHistoryUnlocked={isHistoryUnlocked}
        onNavigate={handleNavigate}
        onStartNew={handleStartNewEvaluation}
      />

      <div className="flex-1">
        {currentView === 'intro' && (
          <IntroSection onStartForm={() => handleNavigate('form')} />
        )}

        {currentView === 'form' && (
          <QuestionnaireView
            profile={profile}
            answers={answers}
            openResponses={openResponses}
            savedLeaders={savedLeaders}
            initialScrollSection={initialScrollSection}
            onInitialScrollHandled={handleInitialScrollHandled}
            onUpdateProfile={setProfile}
            onSelectAnswer={handleSelectAnswer}
            onUpdateOpenResponse={handleUpdateOpenResponse}
            onAddSavedLeader={handleAddSavedLeader}
            onRemoveSavedLeader={handleRemoveSavedLeader}
            onSubmitEvaluation={handleSubmitEvaluation}
          />
        )}

        {currentView === 'results' && activeResult && (
          <ResultsView
            evaluation={activeResult}
            autoExportPending={autoExportPending}
            cloudSaveStatus={cloudSaveStatus}
            cloudErrorMessage={cloudSaveError}
            onAutoExportHandled={handleAutoExportHandled}
            onSaveToCloud={(ev) => persistEvaluationToCloud(ev)}
            onStartNewEvaluation={handleStartNewEvaluation}
          />
        )}

        {currentView === 'history' && !isHistoryUnlocked && (
          <HistoryLockGate
            onUnlocked={() => setIsHistoryUnlocked(true)}
            onResetAndClearHistory={handleClearLocalHistory}
          />
        )}

        {currentView === 'history' && isHistoryUnlocked && (
          <HistoryView
            evaluations={mergedHistory}
            currentUser={currentUser}
            cloudError={cloudError}
            onSignInGoogle={handleSignInGoogle}
            onSignOutGoogle={handleSignOutGoogle}
            onViewEvaluation={handleViewHistoryEvaluation}
            onDeleteEvaluation={(id) => void handleDeleteEvaluation(id)}
            onClearLocalHistory={handleClearLocalHistory}
            onLockHistory={() => setIsHistoryUnlocked(false)}
            onStartNew={handleStartNewEvaluation}
          />
        )}
      </div>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-10">
          <span className="font-display font-semibold text-[#0F294A]">
            Impact Centre Chrétien · Je fais mon évaluation
          </span>
          <span>Barème sur 100 points · Exportation PDF individuelle</span>
        </div>
      </footer>
    </div>
  );
}
