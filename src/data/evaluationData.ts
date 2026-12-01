import {
  AppreciationTier,
  AxisDefinition,
  AxisScoreSummary,
  CompletedEvaluation,
  OpenQuestion,
  RespondentProfile,
  ScoredQuestion,
} from '../types/evaluation';

export const EVALUATION_HEADER = {
  kicker: "Bilan annuel d'auto-évaluation spirituelle & leadership",
  title: 'Auto-évaluation annuelle — Croissance spirituelle et leadership',
  introduction:
    "Ce formulaire d'auto-évaluation annuelle est un temps de recul personnel devant Dieu pour faire le point avec honnêteté, humilité et transparence sur votre marche spirituelle, votre engagement dans le discipolat et votre fidélité au cours de l'année écoulée. L'objectif n'est pas de juger, mais d'identifier vos forces et les domaines dans lesquels l'église peut vous accompagner et prier avec vous pour l'année à venir.",
  confidentialityNote:
    'Confidentialité & bienveillance : chaque réponse est accueillie dans un esprit pastoral, sans jugement, afin de bâtir un accompagnement adapté.',
};

export const AXES: AxisDefinition[] = [
  {
    id: 'axe1',
    number: 1,
    title: 'Consistance & Croissance spirituelle personnelle',
    shortTitle: 'Croissance spirituelle',
    maxPoints: 35,
    description:
      'Vie de Parole, régularité de la prière personnelle, connexion aux temps matinaux, jeûnes et traversées mensuelles.',
  },
  {
    id: 'axe2',
    number: 2,
    title: 'Discipolat, Évangélisation & Croissance intellectuelle/spirituelle',
    shortTitle: 'Discipolat & Croissance',
    maxPoints: 30,
    description:
      'Vie en Famille de Disciples, invitations, suivi des âmes, lectures chrétiennes et formations spirituelles.',
  },
  {
    id: 'axe3',
    number: 3,
    title: 'Fidélité financière — Dîmes & Offrandes',
    shortTitle: 'Dîmes & Offrandes',
    maxPoints: 20,
    description:
      'Régularité et intentionnalité dans le versement de la dîme et des offrandes et libéralités.',
  },
  {
    id: 'axe4',
    number: 4,
    title: 'Leadership spirituel & Engagement dans le service',
    shortTitle: 'Leadership & Service',
    maxPoints: 15,
    description:
      'Assiduité aux programmes ADP, cultes, réunions des leaders et posture intérieure dans le service.',
  },
];

export const SCORED_QUESTIONS: ScoredQuestion[] = [
  // AXE 1 (35 pts)
  {
    code: '1',
    axisId: 'axe1',
    title: 'Lecture et méditation de la Bible',
    prompt:
      'À quelle fréquence avez-vous lu et médité la Parole de Dieu personnellement cette année ?',
    maxPoints: 7,
    options: [
      { id: '1_A', label: 'Quotidiennement (6-7 j/sem)', points: 7 },
      { id: '1_B', label: 'Régulièrement (4-5 j/sem)', points: 5 },
      { id: '1_C', label: 'Occasionnellement (2-3 j/sem)', points: 3 },
      { id: '1_D', label: 'Rarement (0-1 j/sem)', points: 1 },
    ],
  },
  {
    code: '2',
    axisId: 'axe1',
    title: 'Temps de prière personnelle',
    prompt: 'Quelle a été la régularité de vos temps de prière personnelle ?',
    maxPoints: 6,
    options: [
      { id: '2_A', label: 'Quotidienne (6-7 j/sem)', points: 6 },
      { id: '2_B', label: 'Régulière (4-5 j/sem)', points: 4.5 },
      { id: '2_C', label: 'Occasionnelle (2-3 j/sem)', points: 2.5 },
      { id: '2_D', label: 'Rare (0-1 j/sem)', points: 1 },
    ],
  },
  {
    code: '2b',
    axisId: 'axe1',
    title: "Moyenne d'heures hebdomadaires de prière",
    prompt:
      "Quelle est votre moyenne d'heures de prière personnelle par semaine cette année ?",
    maxPoints: 4,
    options: [
      { id: '2b_A', label: '7 heures ou plus / semaine', points: 4 },
      { id: '2b_B', label: '4 à 6 heures / semaine', points: 3 },
      { id: '2b_C', label: '2 à 3 heures / semaine', points: 2 },
      { id: '2b_D', label: 'Moins de 2 heures / semaine', points: 0.5 },
    ],
  },
  {
    code: '3',
    axisId: 'axe1',
    title: 'Connexion à Commande au Matin',
    prompt:
      'Quelle a été votre assiduité aux sessions de prière Commande au Matin ?',
    maxPoints: 5,
    options: [
      { id: '3_A', label: 'Très assidu (> 80 % du temps)', points: 5 },
      { id: '3_B', label: 'Régulier (50 % à 80 %)', points: 3.5 },
      { id: '3_C', label: 'Irrégulier (20 % à 49 %)', points: 2 },
      { id: '3_D', label: 'Rarement ou jamais (< 20 %)', points: 0 },
    ],
  },
  {
    code: '4',
    axisId: 'axe1',
    title: 'Connexion à la Dévotion matinale',
    prompt:
      'Quelle a été votre régularité dans le suivi de la Dévotion matinale ?',
    maxPoints: 5,
    options: [
      { id: '4_A', label: 'Très assidu (> 80 % du temps)', points: 5 },
      { id: '4_B', label: 'Régulier (50 % à 80 %)', points: 3.5 },
      { id: '4_C', label: 'Irrégulier (20 % à 49 %)', points: 2 },
      { id: '4_D', label: 'Rarement ou jamais (< 20 %)', points: 0 },
    ],
  },
  {
    code: '5',
    axisId: 'axe1',
    title: "Jeûnes (personnels et de l'église)",
    prompt:
      "Quelle a été votre pratique des jeûnes personnels et votre participation aux jeûnes de l'église cette année ?",
    maxPoints: 4,
    options: [
      {
        id: '5_A',
        label: "Fidèle aux jeûnes personnels ET aux jeûnes de l'église",
        points: 4,
      },
      {
        id: '5_B',
        label: "Régulier sur l'un des deux, ponctuel sur l'autre",
        points: 2.5,
      },
      { id: '5_C', label: 'Ponctuel (quelques jeûnes seulement)', points: 1.5 },
      { id: '5_D', label: 'Rare ou aucun jeûne pratiqué', points: 0 },
    ],
  },
  {
    code: '6',
    axisId: 'axe1',
    title: 'Temps de prières de traversée des mois',
    prompt:
      'Avez-vous participé aux temps de prières de traversée des mois cette année ?',
    maxPoints: 4,
    options: [
      {
        id: '6_A',
        label: 'Oui, à presque toutes les traversées (80 %+)',
        points: 4,
      },
      { id: '6_B', label: 'Oui, à la majorité (50 % à 79 %)', points: 2.5 },
      { id: '6_C', label: 'Occasionnellement (< 50 %)', points: 1 },
      { id: '6_D', label: 'Jamais', points: 0 },
    ],
  },

  // AXE 2 (30 pts — 6 items × 5 pts)
  {
    code: '7',
    axisId: 'axe2',
    title: 'Appartenance à une Famille de Disciples',
    prompt: "Êtes-vous membre actif d'une Famille de Disciples ?",
    maxPoints: 5,
    options: [
      { id: '7_A', label: 'Oui, membre actif et très assidu', points: 5 },
      { id: '7_B', label: 'Oui, mais participation irrégulière', points: 2.5 },
      { id: '7_C', label: 'Non, pas encore rattaché', points: 0 },
    ],
  },
  {
    code: '8',
    axisId: 'axe2',
    title: "Invitations d'âmes à l'église",
    prompt:
      "Combien de nouvelles personnes avez-vous personnellement invitées à l'église ou à une Famille de Disciples cette année ?",
    maxPoints: 5,
    options: [
      { id: '8_A', label: '10 personnes ou plus', points: 5 },
      { id: '8_B', label: '6 à 9 personnes', points: 4 },
      { id: '8_C', label: '3 à 5 personnes', points: 2.5 },
      { id: '8_D', label: '1 à 2 personnes', points: 1 },
      { id: '8_E', label: 'Aucune personne', points: 0 },
    ],
  },
  {
    code: '9',
    axisId: 'axe2',
    title: 'Suivi et encadrement des âmes',
    prompt:
      "Combien d'âmes suivez-vous personnellement et régulièrement dans leur marche spirituelle ?",
    maxPoints: 5,
    options: [
      { id: '9_A', label: '12 âmes ou plus suivies régulièrement', points: 5 },
      { id: '9_B', label: '7 à 11 âmes suivies régulièrement', points: 4 },
      { id: '9_C', label: '3 à 6 âmes suivies régulièrement', points: 2.5 },
      { id: '9_D', label: '1 à 2 âmes suivies régulièrement', points: 1 },
      { id: '9_E', label: 'Aucune âme suivie actuellement', points: 0 },
    ],
  },
  {
    code: '10',
    axisId: 'axe2',
    title: 'Lectures chrétiennes',
    prompt:
      "Combien de livres de l'Apôtre Yvan CASTANOU avez-vous lus cette année ?",
    maxPoints: 5,
    options: [
      { id: '10_A', label: '5 livres ou plus', points: 5 },
      { id: '10_B', label: '3 à 4', points: 3.5 },
      { id: '10_C', label: '1 à 2', points: 2 },
      { id: '10_D', label: 'Aucun', points: 0 },
    ],
    inlineTextQuestion: {
      code: '10_titres',
      label: 'Citez les titres lus (facultatif)',
      placeholder:
        "Ex. : Maintenant ça suffit, La puissance de la prière... (Facultatif)",
    },
  },
  {
    code: '10b',
    axisId: 'axe2',
    title: 'Formations spirituelles ou camps',
    prompt:
      'Avez-vous suivi des formations spirituelles ou des camps cette année ? Combien ? (Citez-les ci-dessous)',
    maxPoints: 5,
    options: [
      {
        id: '10b_A',
        label: '3 ou plus suivis/participés (avec noms cités)',
        points: 5,
      },
      { id: '10b_B', label: '2 suivis/participés (avec noms cités)', points: 3.5 },
      { id: '10b_C', label: '1 suivi/participé (avec nom cité)', points: 2 },
      { id: '10b_D', label: 'Aucun suivi cette année', points: 0 },
    ],
    inlineTextQuestion: {
      code: '10b_formations',
      label: 'Citez les formations ou camps suivis (facultatif)',
      placeholder:
        'Ex. : École des disciples, Camp de leadership, Séminaire... (Facultatif)',
    },
  },
  {
    code: '10c',
    axisId: 'axe2',
    title: 'IMPACT X',
    prompt:
      'À quelle fréquence vous êtes-vous connecté à IMPACT X cette année ?',
    maxPoints: 5,
    options: [
      { id: '10c_A', label: 'Quotidiennement (6-7 j/sem)', points: 5 },
      { id: '10c_B', label: 'Régulièrement (4-5 j/sem)', points: 3.5 },
      { id: '10c_C', label: 'Occasionnellement (2-3 j/sem)', points: 2 },
      { id: '10c_D', label: 'Rarement (0-1 j/sem)', points: 0.5 },
    ],
  },

  // AXE 3 (20 pts)
  {
    code: '11',
    axisId: 'axe3',
    title: 'Fidélité dans la dîme',
    prompt:
      'Avez-vous été fidèle dans le versement régulier de votre dîme cette année ?',
    maxPoints: 12,
    options: [
      {
        id: '11_A',
        label: "Oui, fidèle sur l'ensemble de mes revenus",
        points: 12,
      },
      {
        id: '11_B',
        label: 'Régulier, avec quelques oublis ponctuels',
        points: 8,
      },
      { id: '11_C', label: 'Irrégulier', points: 4 },
      { id: '11_D', label: 'Non pratiqué cette année', points: 0 },
    ],
  },
  {
    code: '12',
    axisId: 'axe3',
    title: 'Offrandes et libéralités',
    prompt:
      'Comment évaluez-vous votre fidélité dans vos offrandes (cultes, actions sociales, projets et soutiens) ?',
    maxPoints: 8,
    options: [
      { id: '12_A', label: 'Régulière et intentionnelle', points: 8 },
      {
        id: '12_B',
        label: 'Régulière sans planification particulière',
        points: 5,
      },
      { id: '12_C', label: 'Occasionnelle', points: 2 },
      { id: '12_D', label: 'Rare ou inexistante', points: 0 },
    ],
  },

  // AXE 4 (15 pts)
  {
    code: '13',
    axisId: 'axe4',
    title: 'Participations aux programmes du vendredi ADP',
    prompt:
      'Quelle a été votre présence aux programmes du vendredi ADP cette année ?',
    maxPoints: 5,
    options: [
      { id: '13_A', label: 'Très assidu (80 % et plus)', points: 5 },
      { id: '13_B', label: 'Régulier (50 % à 79 %)', points: 3.5 },
      { id: '13_C', label: 'Irrégulier (20 % à 49 %)', points: 1.5 },
      { id: '13_D', label: 'Rarement ou jamais (< 20 %)', points: 0 },
    ],
  },
  {
    code: '14a',
    axisId: 'axe4',
    title: 'Participation aux cultes',
    prompt:
      "Quelle a été votre assiduité globale aux cultes de l'église cette année ?",
    maxPoints: 4,
    options: [
      { id: '14a_A', label: 'Exemplaire (85 % et plus)', points: 4 },
      { id: '14a_B', label: 'Bonne (65 % à 84 %)', points: 2.5 },
      { id: '14a_C', label: 'Moyenne (40 % à 64 %)', points: 1.5 },
      { id: '14a_D', label: 'Insuffisante (< 40 %)', points: 0 },
    ],
  },
  {
    code: '14b',
    axisId: 'axe4',
    title: 'Participation aux réunions des leaders',
    prompt:
      'Quelle a été votre présence aux réunions et rencontres de leaders cette année ?',
    maxPoints: 3,
    options: [
      { id: '14b_A', label: 'Très assidu (85 % et plus)', points: 3 },
      { id: '14b_B', label: 'Régulier (65 % à 84 %)', points: 2 },
      { id: '14b_C', label: 'Irrégulier (40 % à 64 %)', points: 1 },
      { id: '14b_D', label: 'Rarement ou jamais (< 40 %)', points: 0 },
    ],
  },
  {
    code: '15',
    axisId: 'axe4',
    title: 'Posture spirituelle dans le service',
    prompt:
      'Comment évaluez-vous votre paix intérieure, votre humilité et votre joie à servir cette année ?',
    maxPoints: 3,
    options: [
      {
        id: '15_A',
        label: 'Très élevée (paix, humilité et joie constantes)',
        points: 3,
      },
      {
        id: '15_B',
        label: 'Bonne (quelques moments de fatigue vite surmontés)',
        points: 2,
      },
      {
        id: '15_C',
        label: 'Mitigée (tensions ou lassitude fréquentes)',
        points: 1,
      },
      { id: '15_D', label: 'Difficile', points: 0 },
    ],
  },
];

export const OPEN_QUESTIONS: OpenQuestion[] = [
  {
    code: 'O1',
    category: 'open',
    title: 'Victoire & reconnaissance',
    prompt:
      'Quelle a été votre plus grande victoire spirituelle ou sujet de reconnaissance dans votre marche avec Dieu cette année ?',
    placeholder:
      'Partagez librement ce que le Seigneur a accompli dans votre vie ou votre service... (Facultatif)',
  },
  {
    code: 'O2',
    category: 'open',
    title: "Besoin d'accompagnement",
    prompt:
      "Dans quel domaine précis souhaitez-vous être soutenu, formé ou accompagné l'année prochaine ?",
    placeholder:
      'Ex. : Vie de prière, encadrement des âmes, équilibre service/famille, formation biblique... (Facultatif)',
  },
];

export function formatScore(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded)
    ? rounded.toString()
    : rounded.toFixed(1).replace('.', ',');
}

export function getAppreciationTier(totalScore: number): AppreciationTier {
  if (totalScore >= 85) {
    return {
      label: 'Maturité & Constance remarquables',
      summary:
        'Votre bilan reflète une discipline spirituelle solide, un engagement fidèle dans le discipolat et une posture de service exemplaire.',
      pastoralGuidance:
        'Continuez à veiller sur votre feu intérieur et à transmettre cette constance aux âmes et collaborateurs que vous encadrez.',
      tone: 'excellent',
    };
  }
  if (totalScore >= 70) {
    return {
      label: 'Croissance solide & Fidélité affirmée',
      summary:
        'Vous marchez avec régularité dans les fondements essentiels de la vie chrétienne et du leadership spirituel.',
      pastoralGuidance:
        "Identifiez l'axe où votre marge de progression est la plus grande afin d'en faire un objectif prioritaire et prié pour l'année à venir.",
      tone: 'solid',
    };
  }
  if (totalScore >= 50) {
    return {
      label: "Bases présentes & Axes d'affermissement",
      summary:
        'Des fondations réelles sont posées, mais certains domaines ont connu des irrégularités ou des saisons plus exigeantes.',
      pastoralGuidance:
        'Un accompagnement pastoral ciblé et des objectifs simples par trimestre vous aideront à retrouver élan et régularité.',
      tone: 'developing',
    };
  }
  return {
    label: 'Temps de renouvellement & Accompagnement pastoral',
    summary:
      "Ce bilan honnête devant Dieu met en lumière un besoin de ressourcement, de réajustement des priorités et de soutien fraternel.",
    pastoralGuidance:
      "Prenez ce résultat sans culpabilité : partagez-le avec votre responsable pastoral afin de mettre en place un parcours d'encouragement et de prière.",
    tone: 'renewal',
  };
}

export function computeEvaluation(
  profile: RespondentProfile,
  answers: Record<string, string>,
  openResponses: Record<string, string>
): CompletedEvaluation {
  const axisScores: AxisScoreSummary[] = AXES.map((axis) => {
    const axisQuestions = SCORED_QUESTIONS.filter((q) => q.axisId === axis.id);
    const score = axisQuestions.reduce((sum, question) => {
      const selectedOptionId = answers[question.code];
      const option = question.options.find((opt) => opt.id === selectedOptionId);
      return sum + (option ? option.points : 0);
    }, 0);

    const roundedScore = Math.round(score * 10) / 10;
    const percentage = Math.round((roundedScore / axis.maxPoints) * 100);

    return {
      axis,
      score: roundedScore,
      maxPoints: axis.maxPoints,
      percentage,
    };
  });

  const totalScore =
    Math.round(axisScores.reduce((sum, item) => sum + item.score, 0) * 10) / 10;
  const maxTotalScore = AXES.reduce((sum, axis) => sum + axis.maxPoints, 0);

  return {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    submittedAt: new Date().toISOString(),
    profile,
    answers: { ...answers },
    openResponses: { ...openResponses },
    totalScore,
    maxTotalScore,
    axisScores,
    tier: getAppreciationTier(totalScore),
  };
}
