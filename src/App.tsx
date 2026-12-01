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
import { SCORED_QUESTIONS, computeEvaluation } from './data/evaluationData';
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

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('intro');
  const [initialScrollSection, setInitialScrollSection] = useState<SectionKey | null>(null);
  const [isHistoryUnlocked, setIsHistoryUnlocked] = useState(false);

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
        setCloudError(
          quotaMsg ||
            'Accès restreint ou erreur de synchronisation avec la base de données.'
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

  const answeredCount = SCORED_QUESTIONS.filter((q) => Boolean(answers[q.code])).length;
  const hasDraft = answeredCount > 0 || profile.fullName.trim().length > 0;

  const handleNavigate = (view: AppView) => {
    setInitialScrollSection(null);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSection = (section: 'axe1' | 'axe2' | 'axe3' | 'axe4') => {
    setInitialScrollSection(section);
    setCurrentView('form');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    async (evaluation: CompletedEvaluation, userOverride?: User) => {
      let targetUser = userOverride ?? currentUser;
      if (!targetUser) {
        try {
          const cred = await signInWithPopup(auth, googleProvider);
          targetUser = cred.user;
        } catch {
          setCloudSaveStatus('needs-auth');
          return;
        }
      }

      setCloudSaveStatus('saving');
      setCloudSaveError(null);
      try {
        await saveEvaluationToFirestore(evaluation, targetUser);
        setCloudSaveStatus('saved');
      } catch (err) {
        const quotaMsg = formatFirestoreQuotaNotice(err);
        setCloudSaveStatus('error');
        setCloudSaveError(
          quotaMsg ||
            "Erreur lors de l'enregistrement dans Firestore. Vérifiez votre connexion."
        );
      }
    },
    [currentUser]
  );

  const handleSubmitEvaluation = () => {
    const completed = computeEvaluation(profile, answers, openResponses);
    setLocalHistory((prev) => [completed, ...prev]);
    setActiveResult(completed);
    setAutoExportPending(true);
    setProfile({ ...DEFAULT_PROFILE });
    setAnswers({});
    setOpenResponses({});
    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentUser) {
      void persistEvaluationToCloud(completed, currentUser);
    } else {
      setCloudSaveStatus('needs-auth');
      setCloudSaveError(null);
    }
  };

  const handleSignInGoogle = async () => {
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setCloudError('Connexion Google annulée ou bloquée par le navigateur.');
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
      cloudEvaluations.some((ev) => ev.id === evaluation.id)
        ? 'saved'
        : currentUser
        ? 'needs-auth'
        : 'idle'
    );
    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <TopBar
        currentView={currentView}
        hasActiveResult={Boolean(activeResult)}
        historyCount={mergedHistory.length}
        isHistoryUnlocked={isHistoryUnlocked}
        onNavigate={handleNavigate}
        onStartNew={handleStartNewEvaluation}
      />

      <div className="flex-1">
        {currentView === 'intro' && (
          <IntroSection
            hasDraft={hasDraft}
            answeredCount={answeredCount}
            onStartForm={() => handleNavigate('form')}
            onStartSection={handleStartSection}
            onResetAndStart={handleStartNewEvaluation}
          />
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

      <footer className="no-print border-t border-[#E6E0D4] bg-[#FBF9F5]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#57534E] lg:px-10">
          <span>
            Je fais mon évaluation — Croissance spirituelle et leadership
          </span>
          <span>Barème sur 100 points · Exportation PDF individuelle</span>
        </div>
      </footer>
    </div>
  );
}
