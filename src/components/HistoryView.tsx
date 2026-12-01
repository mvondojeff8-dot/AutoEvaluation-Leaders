import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  Eye,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';
import { formatScore } from '../data/evaluationData';
import { ADMIN_EMAIL } from '../firebase';
import { CompletedEvaluation } from '../types/evaluation';
import { exportEvaluationsToCsv } from '../utils/csvExport';
import { setHistoryPassword, verifyHistoryPassword } from '../utils/passwordLock';
import { generateEvaluationPdf } from '../utils/pdfExport';

interface HistoryViewProps {
  evaluations: CompletedEvaluation[];
  currentUser: User | null;
  cloudError: string | null;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onViewEvaluation: (evaluation: CompletedEvaluation) => void;
  onDeleteEvaluation: (id: string) => void;
  onClearLocalHistory: () => void;
  onLockHistory: () => void;
  onStartNew: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  evaluations,
  currentUser,
  cloudError,
  onSignInGoogle,
  onSignOutGoogle,
  onViewEvaluation,
  onDeleteEvaluation,
  onClearLocalHistory,
  onLockHistory,
  onStartNew,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Change password inline state
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [confirmNextPw, setConfirmNextPw] = useState('');
  const [pwFeedback, setPwFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const isAdminUser =
    Boolean(currentUser?.emailVerified) &&
    currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return evaluations;
    return evaluations.filter(
      (ev) =>
        ev.profile.fullName.toLowerCase().includes(q) ||
        ev.profile.year.toLowerCase().includes(q)
    );
  }, [evaluations, searchQuery]);

  const averageScore = useMemo(() => {
    if (evaluations.length === 0) return 0;
    const sum = evaluations.reduce((acc, ev) => acc + ev.totalScore, 0);
    return Math.round((sum / evaluations.length) * 10) / 10;
  }, [evaluations]);

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwFeedback(null);

    const isCurrentValid = await verifyHistoryPassword(currentPw);
    if (!isCurrentValid) {
      setPwFeedback({ type: 'error', text: 'Mot de passe actuel incorrect.' });
      return;
    }
    if (nextPw.length < 4) {
      setPwFeedback({
        type: 'error',
        text: 'Le nouveau mot de passe doit contenir au moins 4 caractères.',
      });
      return;
    }
    if (nextPw !== confirmNextPw) {
      setPwFeedback({
        type: 'error',
        text: 'Les nouveaux mots de passe ne correspondent pas.',
      });
      return;
    }

    await setHistoryPassword(nextPw);
    setCurrentPw('');
    setNextPw('');
    setConfirmNextPw('');
    setPwFeedback({
      type: 'success',
      text: 'Mot de passe mis à jour avec succès.',
    });
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D4] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#9A5B13]">
            Registre protégé
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#1C1917]">
            Historique des auto-évaluations
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            {evaluations.length} évaluation{evaluations.length > 1 ? 's' : ''} enregistrée
            {evaluations.length > 1 ? 's' : ''}
            {evaluations.length > 0 && ` · Moyenne globale : ${formatScore(averageScore)} / 100`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowChangePw((prev) => !prev);
              setPwFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mot de passe</span>
          </button>

          <button
            type="button"
            onClick={onLockHistory}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
            <span>Verrouiller</span>
          </button>

          {evaluations.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportEvaluationsToCsv(evaluations)}
                className="inline-flex items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
                <span>Exporter CSV</span>
              </button>

              {!currentUser && (
                <>
                  {!confirmClearAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="rounded-md border border-[#E6E0D4] px-3.5 py-2 text-xs font-medium text-[#57534E] transition-colors hover:border-[#9A3412] hover:text-[#9A3412] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Vider
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClearLocalHistory();
                          setConfirmClearAll(false);
                        }}
                        className="rounded-md bg-[#9A3412] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7C2D12] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="rounded-md border border-[#D6CEBE] bg-white px-3 py-2 text-xs font-medium text-[#44403C] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Firestore Database Connection Strip */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-lg border border-[#E6E0D4] bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Cloud className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
          <div>
            {currentUser ? (
              <>
                <p className="text-sm font-semibold text-[#1C1917]">
                  Base de données Firestore connectée
                </p>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Compte : {currentUser.email}
                  {isAdminUser ? ' · Accès administrateur (tous les bilans)' : ' · Vos bilans personnels'}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-[#1C1917]">
                  Connexion à la base de données en ligne
                </p>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Connectez-vous avec votre compte Google pour synchroniser et consulter les évaluations enregistrées dans Firestore.
                </p>
              </>
            )}
            {cloudError && (
              <p className="mt-1 text-xs font-medium text-[#9A3412]">{cloudError}</p>
            )}
          </div>
        </div>

        <div className="shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() => void onSignOutGoogle()}
              className="inline-flex items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Connexion Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Password Change Drawer */}
      {showChangePw && (
        <form
          onSubmit={handleChangePasswordSubmit}
          className="mt-6 rounded-lg border border-[#E6E0D4] bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-[#1C1917]">
            Modifier le mot de passe de l'historique
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
            <div>
              <label
                htmlFor="pw-current"
                className="block text-xs font-medium text-[#57534E]"
              >
                Mot de passe actuel
              </label>
              <input
                id="pw-current"
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D6CEBE] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pw-next"
                className="block text-xs font-medium text-[#57534E]"
              >
                Nouveau mot de passe
              </label>
              <input
                id="pw-next"
                type="password"
                value={nextPw}
                onChange={(e) => setNextPw(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D6CEBE] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-xs font-medium text-[#57534E]"
              >
                Confirmer
              </label>
              <input
                id="pw-confirm"
                type="password"
                value={confirmNextPw}
                onChange={(e) => setConfirmNextPw(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D6CEBE] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
          {pwFeedback && (
            <p
              className={`mt-2.5 text-xs font-medium ${
                pwFeedback.type === 'error' ? 'text-[#9A3412]' : 'text-[#14532D]'
              }`}
            >
              {pwFeedback.text}
            </p>
          )}
        </form>
      )}

      {evaluations.length === 0 ? (
        <div className="mt-10 rounded-lg border border-[#E6E0D4] bg-white px-6 py-14 text-center">
          <h2 className="font-serif text-xl font-medium text-[#1C1917]">
            Aucune auto-évaluation enregistrée pour le moment
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E]">
            Dès qu'un responsable termine son auto-évaluation, sa fiche et sa note sur 100 apparaissent ici pour consultation ou ré-exportation en PDF.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] cursor-pointer"
          >
            Commencer une auto-évaluation
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom ou année..."
              className="w-full rounded-md border border-[#D6CEBE] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="mt-6 overflow-hidden rounded-lg border border-[#E6E0D4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6E0D4] bg-[#FBF9F5] text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    <th className="px-5 py-3.5">Responsable</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Axes (35 / 30 / 20 / 15)</th>
                    <th className="px-4 py-3.5 text-right">Note / 100</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0D4]">
                  {filtered.map((ev) => {
                    const dateStr = new Date(ev.submittedAt).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    });
                    const axisScoresList = ev.axisScores
                      .map((a) => formatScore(a.score))
                      .join(' · ');

                    return (
                      <tr key={ev.id} className="hover:bg-[#FBF9F5]/70">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-[#1C1917]">
                            {ev.profile.fullName}
                          </div>
                          <div className="text-xs text-[#57534E]">
                            Bilan {ev.profile.year}
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-[#57534E] tabular-nums whitespace-nowrap">
                          {dateStr}
                        </td>
                        <td className="px-4 py-4 text-right font-mono text-xs text-[#57534E] tabular-nums whitespace-nowrap">
                          {axisScoresList}
                        </td>
                        <td className="px-4 py-4 text-right font-mono text-base font-semibold text-[#1E3A8A] tabular-nums whitespace-nowrap">
                          {formatScore(ev.totalScore)} / 100
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onViewEvaluation(ev)}
                              className="inline-flex items-center gap-1.5 rounded border border-[#D6CEBE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Voir</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => generateEvaluationPdf(ev, { autoSave: true })}
                              className="inline-flex items-center gap-1.5 rounded bg-[#1E3A8A] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#172D6B] cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEvaluation(ev.id)}
                              aria-label={`Supprimer l'évaluation de ${ev.profile.fullName}`}
                              className="rounded border border-transparent p-1.5 text-[#78716C] hover:border-[#E6E0D4] hover:text-[#9A3412] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#57534E]">
                        Aucun résultat ne correspond à « {searchQuery} ».
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </main>
  );
};
