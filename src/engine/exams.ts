export type ExamSize = 10 | 20 | 25;
export function examSummary(answers: readonly boolean[], total: ExamSize) {
  if (answers.length !== total)
    throw Error("Sınavın tüm soruları tamamlanmadı.");
  const correct = answers.filter(Boolean).length;
  return {
    total,
    correct,
    wrong: total - correct,
    percent: Math.round((correct / total) * 100),
  };
}
