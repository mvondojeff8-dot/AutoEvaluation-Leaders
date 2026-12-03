import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  AXES,
  SCORED_QUESTIONS,
  formatScore,
  getAppreciationTier,
} from '../data/evaluationData';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isAdminEmail,
} from '../firebase';
import { AxisScoreSummary, CompletedEvaluation } from '../types/evaluation';

const ALLOWED_ANSWER_KEYS = SCORED_QUESTIONS.map((q) => q.code);
const ALLOWED_OPEN_KEYS = ['10_titres', '10b_formations', 'O1', 'O2'] as const;

function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `eval_${Date.now()}`;
}

export async function saveEvaluationToFirestore(
  evaluation: CompletedEvaluation,
  user: User | null
): Promise<string> {
  const docId = sanitizeDocId(evaluation.id);
  const path = `evaluations/${docId}`;

  // Enforce strict blueprint schema bounds prior to Firestore mutation
  const sanitizedAnswers: Record<string, string> = {};
  for (const key of ALLOWED_ANSWER_KEYS) {
    const val = (evaluation.answers[key] || '').trim().slice(0, 16);
    if (!val) {
      throw new Error(`Réponse manquante pour la question ${key}.`);
    }
    sanitizedAnswers[key] = val;
  }

  const sanitizedOpen: Record<string, string> = {};
  for (const key of ALLOWED_OPEN_KEYS) {
    const raw = (evaluation.openResponses[key] || '').trim();
    if (raw) {
      const limit = key === 'O1' || key === 'O2' ? 4000 : 2000;
      sanitizedOpen[key] = raw.slice(0, limit);
    }
  }

  const axisMap = Object.fromEntries(
    evaluation.axisScores.map((a) => [a.axis.id, a.score])
  );

  const effectiveUser = auth.currentUser ?? user;
  const isVerifiedAuth = Boolean(
    effectiveUser && effectiveUser.emailVerified && effectiveUser.email
  );

  const payload = {
    authorUid: isVerifiedAuth ? effectiveUser!.uid.slice(0, 128) : 'anonymous',
    authorEmail: isVerifiedAuth ? (effectiveUser!.email || '').slice(0, 200) : '',
    fullName: evaluation.profile.fullName.trim().slice(0, 120) || 'Responsable',
    year: (evaluation.profile.year.trim() || '2026').slice(0, 10),
    submittedAt: evaluation.submittedAt.slice(0, 40),
    totalScore: Math.max(0, Math.min(100, evaluation.totalScore)),
    axe1Score: Math.max(0, Math.min(35, axisMap.axe1 ?? 0)),
    axe2Score: Math.max(0, Math.min(30, axisMap.axe2 ?? 0)),
    axe3Score: Math.max(0, Math.min(20, axisMap.axe3 ?? 0)),
    axe4Score: Math.max(0, Math.min(15, axisMap.axe4 ?? 0)),
    answers: sanitizedAnswers,
    openResponses: sanitizedOpen,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'evaluations', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToEvaluations(
  user: User,
  onUpdate: (items: CompletedEvaluation[]) => void,
  onPermissionError?: (err: unknown) => void
): () => void {
  const isAdminUser =
    Boolean(user.emailVerified) && isAdminEmail(user.email);

  const colRef = collection(db, 'evaluations');
  const q = isAdminUser
    ? colRef
    : query(colRef, where('authorUid', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CompletedEvaluation[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const answers = (data.answers || {}) as Record<string, string>;
        const openResponses = (data.openResponses || {}) as Record<string, string>;

        const axisScoreValues: Record<string, number> = {
          axe1: Number(data.axe1Score ?? 0),
          axe2: Number(data.axe2Score ?? 0),
          axe3: Number(data.axe3Score ?? 0),
          axe4: Number(data.axe4Score ?? 0),
        };

        const axisScores: AxisScoreSummary[] = AXES.map((axis) => {
          const score = Math.round((axisScoreValues[axis.id] ?? 0) * 10) / 10;
          return {
            axis,
            score,
            maxPoints: axis.maxPoints,
            percentage: Math.round((score / axis.maxPoints) * 100),
          };
        });

        const totalScore = Math.round(Number(data.totalScore ?? 0) * 10) / 10;

        return {
          id: docSnap.id,
          submittedAt:
            typeof data.submittedAt === 'string'
              ? data.submittedAt
              : new Date().toISOString(),
          profile: {
            fullName:
              typeof data.fullName === 'string' ? data.fullName : 'Responsable',
            year: typeof data.year === 'string' ? data.year : '2026',
          },
          answers,
          openResponses,
          totalScore,
          maxTotalScore: 100,
          axisScores,
          tier: getAppreciationTier(totalScore),
        };
      });

      items.sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );
      onUpdate(items);
    },
    (error) => {
      if (onPermissionError) {
        onPermissionError(error);
      }
      try {
        handleFirestoreError(error, OperationType.LIST, 'evaluations');
      } catch (err) {
        console.error('Firestore listener error:', err);
      }
    }
  );
}

export async function deleteEvaluationFromFirestore(
  evaluationId: string
): Promise<void> {
  const docId = sanitizeDocId(evaluationId);
  const path = `evaluations/${docId}`;
  try {
    await deleteDoc(doc(db, 'evaluations', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function formatFirestoreQuotaNotice(error: unknown): string | null {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.toLowerCase().includes('quota exceeded')) {
    return 'Le quota quotidien gratuit Firestore a été atteint. Il sera réinitialisé demain.';
  }
  return null;
}

export function isNonRetryableFirestoreError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('quota exceeded') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission-denied')
  );
}

export { formatScore };
