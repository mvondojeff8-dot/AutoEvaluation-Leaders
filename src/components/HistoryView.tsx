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
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-widest text-[#9A6B16]">
            Registre protégé
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F294A] sm:text-3xl">
            Historique des auto-évaluations
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {evaluations.length} évaluation{evaluations.length > 1 ? 's' : ''} enregistrée
            {evaluations.length > 1 ? 's' : ''}
            {evaluations.length > 0 && ` · Moyenne globale : ${formatScore(averageScore)} / 100`}
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-2.5 sm:w-auto sm:justify-end shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowChangePw((prev) => !prev);
              setPwFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-display text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mot de passe</span>
          </button>

          <button
            type="button"
            onClick={onLockHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-display text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-[#0F294A]" aria-hidden="true" />
            <span>Verrouiller</span>
          </button>

          {evaluations.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportEvaluationsToCsv(evaluations)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-display text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Exporter CSV</span>
              </button>

              {!currentUser && (
                <>
                  {!confirmClearAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="rounded-lg border border-slate-300 px-3.5 py-2 font-display text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:text-red-700 whitespace-nowrap shrink-0 cursor-pointer"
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
                        className="rounded-lg bg-red-700 px-3.5 py-2 font-display text-xs font-semibold text-white hover:bg-red-800 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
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
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,41,74,0.04)] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Cloud className="mt-0.5 h-5 w-5 shrink-0 text-[#0F294A]" aria-hidden="true" />
          <div>
            {currentUser ? (
              <>
                <p className="font-display text-sm font-bold text-slate-900">
                  Base de données Firestore connectée
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Compte : {currentUser.email}
                  {isAdminUser
                    ? ' · Accès administrateur (tous les bilans)'
                    : ` · Compte non administrateur (connectez-vous avec ${ADMIN_EMAIL} pour voir les bilans de tous les responsables)`}
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-sm font-bold text-slate-900">
                  Consulter tous les bilans en ligne
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Chaque évaluation validée est enregistrée automatiquement en base de données. Connectez-vous avec le compte Google administrateur pour afficher les bilans de tous les appareils.
                </p>
              </>
            )}
            {cloudError && (
              <p className="mt-1 text-xs font-medium text-red-700">{cloudError}</p>
            )}
          </div>
        </div>

        <div className="flex w-full justify-center sm:w-auto shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() => void onSignOutGoogle()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 font-display text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap sm:w-auto cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 font-display text-xs font-semibold text-white transition-colors hover:bg-[#163A66] whitespace-nowrap sm:w-auto cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5 text-[#E5B85C]" aria-hidden="true" />
              <span>Connexion Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Password Change Drawer */}
      {showChangePw && (
        <form
          onSubmit={handleChangePasswordSubmit}
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,41,74,0.04)]"
        >
          <h2 className="font-display text-sm font-bold text-[#0F294A]">
            Modifier le mot de passe de l'historique
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
            <div>
              <label
                htmlFor="pw-current"
                className="block text-xs font-medium text-slate-600"
              >
                Mot de passe actuel
              </label>
              <input
                id="pw-current"
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pw-next"
                className="block text-xs font-medium text-slate-600"
              >
                Nouveau mot de passe
              </label>
              <input
                id="pw-next"
                type="password"
                value={nextPw}
                onChange={(e) => setNextPw(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-xs font-medium text-slate-600"
              >
                Confirmer
              </label>
              <input
                id="pw-confirm"
                type="password"
                value={confirmNextPw}
                onChange={(e) => setConfirmNextPw(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#0F294A] px-4 py-2 font-display text-xs font-semibold text-white hover:bg-[#163A66] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
          {pwFeedback && (
            <p
              className={`mt-2.5 text-xs font-medium ${
                pwFeedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {pwFeedback.text}
            </p>
          )}
        </form>
      )}

      {evaluations.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(15,41,74,0.04)]">
          <h2 className="font-display text-xl font-bold text-[#0F294A]">
            {currentUser
              ? 'Aucune auto-évaluation enregistrée pour le moment'
              : 'Aucun bilan local sur cet appareil'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {currentUser
              ? "Dès qu'un responsable termine son auto-évaluation, sa fiche et sa note sur 100 apparaissent ici pour consultation ou ré-exportation en PDF."
              : "Les bilans validés sont enregistrés automatiquement en ligne. Connectez-vous avec votre compte Google administrateur ci-dessus pour consulter les bilans enregistrés depuis tous les téléphones et ordinateurs."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!currentUser && (
              <button
                type="button"
                onClick={() => void onSignInGoogle()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-[#163A66] sm:w-auto cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-[#E5B85C]" aria-hidden="true" />
                <span>Connexion Google administrateur</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStartNew}
              className="w-full rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-display text-sm font-semibold text-[#0F294A] transition-colors hover:bg-slate-50 sm:w-auto cursor-pointer"
            >
              Commencer une auto-évaluation
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom ou année..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
            />
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,41,74,0.04)]">
            {/* Mobile Cards View — zero horizontal scrolling */}
            <div className="divide-y divide-slate-200 md:hidden">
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
                  <div key={ev.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-display text-base font-bold text-slate-900">
                          {ev.profile.fullName}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          Bilan {ev.profile.year} · {dateStr}
                        </div>
                      </div>
                      <div className="shrink-0 font-display text-lg font-extrabold text-[#0F294A] tabular-nums">
                        {formatScore(ev.totalScore)} / 100
                      </div>
                    </div>

                    <div className="font-display text-xs font-medium text-slate-500 tabular-nums">
                      Axes (35 / 30 / 20 / 15) : {axisScoresList}
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onViewEvaluation(ev)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 font-display text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Voir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => generateEvaluationPdf(ev, { autoSave: true })}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0F294A] px-3 py-2 font-display text-xs font-semibold text-white hover:bg-[#163A66] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-[#E5B85C]" aria-hidden="true" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEvaluation(ev.id)}
                        aria-label={`Supprimer l'évaluation de ${ev.profile.fullName}`}
                        className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-sm text-slate-500">
                  Aucun résultat ne correspond à « {searchQuery} ».
                </div>
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-display text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-5 py-3.5">Responsable</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Axes (35 / 30 / 20 / 15)</th>
                    <th className="px-4 py-3.5 text-right">Note / 100</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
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
                      <tr key={ev.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <div className="font-display font-bold text-slate-900">
                            {ev.profile.fullName}
                          </div>
                          <div className="text-xs text-slate-500">
                            Bilan {ev.profile.year}
                          </div>
                        </td>
                        <td className="px-4 py-4 font-display text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {dateStr}
                        </td>
                        <td className="px-4 py-4 text-right font-display text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                          {axisScoresList}
                        </td>
                        <td className="px-4 py-4 text-right font-display text-base font-extrabold text-[#0F294A] tabular-nums whitespace-nowrap">
                          {formatScore(ev.totalScore)} / 100
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onViewEvaluation(ev)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-display text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Voir</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => generateEvaluationPdf(ev, { autoSave: true })}
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F294A] px-2.5 py-1.5 font-display text-xs font-semibold text-white hover:bg-[#163A66] cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5 text-[#E5B85C]" aria-hidden="true" />
                              <span>PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEvaluation(ev.id)}
                              aria-label={`Supprimer l'évaluation de ${ev.profile.fullName}`}
                              className="rounded-md border border-transparent p-1.5 text-slate-400 hover:border-slate-200 hover:text-red-700 cursor-pointer"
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
                      <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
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
