import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import {
  clearHistoryPasswordLock,
  getStoredPasswordLock,
  setHistoryPassword,
  verifyHistoryPassword,
} from '../utils/passwordLock';

interface HistoryLockGateProps {
  onUnlocked: () => void;
  onResetAndClearHistory: () => void;
}

export const HistoryLockGate: React.FC<HistoryLockGateProps> = ({
  onUnlocked,
  onResetAndClearHistory,
}) => {
  const [hasExistingLock, setHasExistingLock] = useState<boolean>(() =>
    Boolean(getStoredPasswordLock())
  );

  // Setup state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Unlock state
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword.length < 4) {
      setErrorMessage('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setIsSubmitting(true);
    try {
      await setHistoryPassword(newPassword);
      setHasExistingLock(true);
      setNewPassword('');
      setConfirmPassword('');
      onUnlocked();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!passwordInput) {
      setErrorMessage('Veuillez saisir votre mot de passe.');
      return;
    }

    setIsSubmitting(true);
    try {
      const valid = await verifyHistoryPassword(passwordInput);
      if (!valid) {
        setErrorMessage('Mot de passe incorrect. Veuillez réessayer.');
        return;
      }
      setPasswordInput('');
      onUnlocked();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetLock = () => {
    clearHistoryPasswordLock();
    onResetAndClearHistory();
    setHasExistingLock(false);
    setShowResetConfirm(false);
    setPasswordInput('');
    setErrorMessage(null);
  };

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-14 lg:px-10">
      <div className="mx-auto max-w-md rounded-lg border border-[#E6E0D4] bg-white p-8">
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-[#9A5B13]">
          <Lock className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
          <span>Accès restreint</span>
        </div>

        {!hasExistingLock ? (
          <>
            <h1 className="mt-3 font-serif text-2xl font-medium text-[#1C1917]">
              Protéger l'historique par mot de passe
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              Aucun mot de passe n'est encore défini. Créez un mot de passe pour verrouiller l'accès à l'historique des auto-évaluations.
            </p>

            <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="lock-setup-pw"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Nouveau mot de passe
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="lock-setup-pw"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 4 caractères"
                    className="w-full rounded-md border border-[#D6CEBE] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="lock-setup-confirm"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Confirmer le mot de passe
                </label>
                <input
                  id="lock-setup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Répétez le mot de passe"
                  className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  autoComplete="new-password"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs font-medium text-[#9A3412]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-md bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] cursor-pointer disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Enregistrement...'
                  : "Activer le verrou et ouvrir l'historique"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-3 font-serif text-2xl font-medium text-[#1C1917]">
              Historique verrouillé
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              Saisissez le mot de passe administrateur pour consulter les bilans enregistrés et exporter les résultats.
            </p>

            <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="lock-unlock-pw"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Mot de passe
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="lock-unlock-pw"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Saisissez le mot de passe"
                    className="w-full rounded-md border border-[#D6CEBE] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs font-medium text-[#9A3412]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Vérification...' : 'Déverrouiller'}</span>
              </button>
            </form>

            <div className="mt-6 border-t border-[#E6E0D4] pt-4">
              {!showResetConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="text-xs font-medium text-[#57534E] hover:text-[#9A3412] cursor-pointer"
                >
                  Mot de passe oublié ?
                </button>
              ) : (
                <div className="rounded-md border border-[#9A3412]/30 bg-[#FEF2F2] p-3.5 text-xs text-[#7F1D1D]">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9A3412]" />
                    <div>
                      <p className="font-semibold">
                        Réinitialiser le mot de passe ?
                      </p>
                      <p className="mt-1">
                        Par confidentialité, la réinitialisation du verrou efface définitivement l'historique stocké sur cet appareil.
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetLock}
                          className="rounded bg-[#9A3412] px-3 py-1.5 font-semibold text-white hover:bg-[#7C2D12] cursor-pointer"
                        >
                          Réinitialiser et effacer
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowResetConfirm(false)}
                          className="rounded border border-[#D6CEBE] bg-white px-3 py-1.5 font-medium text-[#44403C] cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
};
