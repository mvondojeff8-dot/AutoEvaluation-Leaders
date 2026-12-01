import { jsPDF } from 'jspdf';
import {
  AXES,
  OPEN_QUESTIONS,
  SCORED_QUESTIONS,
  formatScore,
} from '../data/evaluationData';
import { CompletedEvaluation } from '../types/evaluation';

/**
 * Normalizes characters not reliably supported by built-in PDF WinAnsi fonts.
 */
function sanitizePdfText(input: string): string {
  return input
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u00A0\u202F]/g, ' ');
}

function buildSafeFilename(evaluation: CompletedEvaluation): string {
  const cleanName = evaluation.profile.fullName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Responsable';

  const cleanYear = evaluation.profile.year.replace(/[^0-9a-zA-Z]/g, '') || 'Bilan';
  return `Bilan_AutoEvaluation_${cleanName}_${cleanYear}.pdf`;
}

export function generateEvaluationPdf(
  evaluation: CompletedEvaluation,
  options: { autoSave?: boolean } = { autoSave: true }
): { filename: string; success: boolean } {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const bottomMargin = 18;

  const NAVY: [number, number, number] = [30, 58, 138];
  const BRONZE: [number, number, number] = [154, 91, 19];
  const CHARCOAL: [number, number, number] = [28, 25, 23];
  const MUTED: [number, number, number] = [87, 83, 78];
  const PAPER_SOFT: [number, number, number] = [247, 244, 238];
  const BORDER_STONE: [number, number, number] = [214, 206, 190];

  let y = 0;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - bottomMargin) {
      doc.addPage();
      y = 18;
    }
  };

  // --- Top Institutional Header Band ---
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setFillColor(...BRONZE);
  doc.rect(0, 34, pageWidth, 1.2, 'F');

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    sanitizePdfText("BILAN ANNUEL D'AUTO-ÉVALUATION SPIRITUELLE & LEADERSHIP"),
    marginX,
    12
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text(
    sanitizePdfText("Relevé individuel d'auto-évaluation"),
    marginX,
    22
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(219, 234, 254);
  doc.text(
    sanitizePdfText('Croissance spirituelle, discipolat, fidélité et service'),
    marginX,
    28.5
  );

  y = 43;

  // --- Respondent Metadata Box ---
  const formattedDate = new Date(evaluation.submittedAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  doc.setFillColor(...PAPER_SOFT);
  doc.setDrawColor(...BORDER_STONE);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, contentWidth, 24, 2, 2, 'FD');

  const colLeftX = marginX + 5;
  const colRightX = marginX + contentWidth / 2 + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(sanitizePdfText('RESPONSABLE (Q0)'), colLeftX, y + 6.5);
  doc.text(sanitizePdfText('BILAN & DATE'), colRightX, y + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...CHARCOAL);
  doc.text(sanitizePdfText(evaluation.profile.fullName), colLeftX, y + 12);
  doc.text(sanitizePdfText(`Année ${evaluation.profile.year}`), colRightX, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    sanitizePdfText('Auto-évaluation individuelle confidentielle'),
    colLeftX,
    y + 19
  );
  doc.text(
    sanitizePdfText(`Date d'édition : ${formattedDate}`),
    colRightX,
    y + 19
  );

  y += 31;

  // --- Global Score Card ---
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.5);
  doc.roundedRect(marginX, y, contentWidth, 34, 2, 2, 'FD');

  // Score block on left
  doc.setFillColor(...NAVY);
  doc.roundedRect(marginX + 4, y + 4, 48, 26, 1.5, 1.5, 'F');

  doc.setTextColor(219, 234, 254);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('NOTE GLOBALE', marginX + 28, y + 10.5, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text(
    `${formatScore(evaluation.totalScore)} / ${evaluation.maxTotalScore}`,
    marginX + 28,
    y + 21.5,
    { align: 'center' }
  );

  // Appreciation summary on right
  const textX = marginX + 58;
  const textW = contentWidth - 63;

  doc.setTextColor(...BRONZE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(sanitizePdfText(evaluation.tier.label), textX, y + 10);

  doc.setTextColor(...CHARCOAL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(`${evaluation.tier.summary} ${evaluation.tier.pastoralGuidance}`),
    textW
  );
  doc.text(summaryLines, textX, y + 15.5);

  y += 42;

  // --- 4 Axes Breakdown ---
  doc.setTextColor(...NAVY);
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(sanitizePdfText('Synthèse par axe (sur 100 points)'), marginX, y);
  y += 3;
  doc.setDrawColor(...BORDER_STONE);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 6;

  for (const item of evaluation.axisScores) {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...CHARCOAL);
    doc.text(
      sanitizePdfText(`Axe ${item.axis.number} : ${item.axis.title}`),
      marginX,
      y
    );

    const scoreText = `${formatScore(item.score)} / ${item.maxPoints} pts (${item.percentage} %)`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...NAVY);
    doc.text(scoreText, marginX + contentWidth, y, { align: 'right' });

    y += 3;
    // Bar track
    doc.setFillColor(235, 230, 223);
    doc.roundedRect(marginX, y, contentWidth, 3.2, 1, 1, 'F');
    // Bar fill
    const fillWidth = Math.max(0, Math.min(contentWidth, (item.score / item.maxPoints) * contentWidth));
    if (fillWidth > 0) {
      doc.setFillColor(...NAVY);
      doc.roundedRect(marginX, y, fillWidth, 3.2, 1, 1, 'F');
    }

    y += 9.5;
  }

  y += 4;

  // --- Detailed Responses by Axis ---
  ensureSpace(22);
  doc.setTextColor(...NAVY);
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(
    sanitizePdfText(`Détail des réponses aux ${SCORED_QUESTIONS.length} items notés`),
    marginX,
    y
  );
  y += 3;
  doc.setDrawColor(...BORDER_STONE);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 6;

  for (const axis of AXES) {
    const axisQuestions = SCORED_QUESTIONS.filter((q) => q.axisId === axis.id);
    const axisSummary = evaluation.axisScores.find((a) => a.axis.id === axis.id);

    ensureSpace(18);
    doc.setFillColor(...PAPER_SOFT);
    doc.rect(marginX, y - 4, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...NAVY);
    doc.text(
      sanitizePdfText(`Axe ${axis.number} — ${axis.title}`),
      marginX + 3,
      y + 1.5
    );
    if (axisSummary) {
      doc.text(
        `${formatScore(axisSummary.score)} / ${axisSummary.maxPoints} pts`,
        marginX + contentWidth - 3,
        y + 1.5,
        { align: 'right' }
      );
    }
    y += 8;

    for (const q of axisQuestions) {
      const selectedOption = q.options.find((opt) => opt.id === evaluation.answers[q.code]);
      const questionLabel = sanitizePdfText(`${q.code}. ${q.title}`);
      const answerLabel = sanitizePdfText(
        selectedOption ? `Réponse : ${selectedOption.label}` : 'Non renseigné'
      );
      const inlineRaw = q.inlineTextQuestion
        ? (evaluation.openResponses[q.inlineTextQuestion.code] || '').trim()
        : '';
      const inlineLabel = inlineRaw ? sanitizePdfText(`Précision : ${inlineRaw}`) : '';

      const ptsLabel = selectedOption
        ? `${formatScore(selectedOption.points)} / ${q.maxPoints} pt${q.maxPoints > 1 ? 's' : ''}`
        : `0 / ${q.maxPoints}`;

      const qLines = doc.splitTextToSize(questionLabel, contentWidth - 32);
      const aLines = doc.splitTextToSize(answerLabel, contentWidth - 32);
      const iLines = inlineLabel ? doc.splitTextToSize(inlineLabel, contentWidth - 8) : [];
      const blockHeight =
        qLines.length * 4.2 +
        aLines.length * 4 +
        (iLines.length > 0 ? iLines.length * 3.8 + 2 : 0) +
        4;

      ensureSpace(blockHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...CHARCOAL);
      doc.text(qLines, marginX + 2, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...NAVY);
      doc.text(ptsLabel, marginX + contentWidth - 2, y, { align: 'right' });

      y += qLines.length * 4.2 + 0.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(aLines, marginX + 4, y);

      y += aLines.length * 4 + 1;

      if (iLines.length > 0) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.3);
        doc.setTextColor(...CHARCOAL);
        doc.text(iLines, marginX + 4, y);
        y += iLines.length * 3.8 + 1.5;
      }

      doc.setDrawColor(236, 232, 224);
      doc.setLineWidth(0.2);
      doc.line(marginX, y, marginX + contentWidth, y);
      y += 4;
    }

    y += 2;
  }

  // --- Open Questions (O1, O2) ---
  ensureSpace(24);
  doc.setTextColor(...NAVY);
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(sanitizePdfText('Questions ouvertes finales (non notées)'), marginX, y);
  y += 3;
  doc.setDrawColor(...BORDER_STONE);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 7;

  for (const oq of OPEN_QUESTIONS) {
    const rawResponse = (evaluation.openResponses[oq.code] || '').trim();
    const promptLines = doc.splitTextToSize(
      sanitizePdfText(`${oq.code}. ${oq.prompt}`),
      contentWidth - 6
    );
    const responseText = rawResponse
      ? sanitizePdfText(rawResponse)
      : 'Aucune précision renseignée.';
    const responseLines = doc.splitTextToSize(responseText, contentWidth - 8);
    const boxHeight = promptLines.length * 4.3 + responseLines.length * 4.2 + 8;

    ensureSpace(boxHeight + 4);

    doc.setFillColor(251, 249, 245);
    doc.setDrawColor(...BORDER_STONE);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, y - 3, contentWidth, boxHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...CHARCOAL);
    doc.text(promptLines, marginX + 3, y + 1.5);

    const answerY = y + 1.5 + promptLines.length * 4.3 + 1.5;
    doc.setFont('helvetica', rawResponse ? 'normal' : 'italic');
    doc.setFontSize(8.6);
    doc.setTextColor(...(rawResponse ? CHARCOAL : MUTED));
    doc.text(responseLines, marginX + 4, answerY);

    y += boxHeight + 4;
  }

  // --- Page Footers ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER_STONE);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 13, marginX + contentWidth, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...MUTED);
    doc.text(
      sanitizePdfText('Bilan personnel & confidentiel - Accompagnement pastoral'),
      marginX,
      pageHeight - 8.5
    );
    doc.text(
      `Page ${i} / ${totalPages}`,
      marginX + contentWidth,
      pageHeight - 8.5,
      { align: 'right' }
    );
  }

  const filename = buildSafeFilename(evaluation);

  if (options.autoSave !== false) {
    try {
      doc.save(filename);
      return { filename, success: true };
    } catch {
      return { filename, success: false };
    }
  }

  return { filename, success: true };
}
