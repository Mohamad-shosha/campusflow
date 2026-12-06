/** Categories allowed by the tutoring_session CHECK constraint (V10__tutoring.sql). */
export const TUTORING_CATEGORIES = [
  'programming',
  'math',
  'science',
  'hardware',
  'general',
] as const;

export const CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  programming: { ar: 'البرمجة والحاسب', en: 'Programming & Computing' },
  math: { ar: 'الرياضيات والإحصاء', en: 'Math & Statistics' },
  science: { ar: 'العلوم والهندسة', en: 'Science & Engineering' },
  hardware: { ar: 'التصميم المنطقي والعتاد', en: 'Digital Logic & Hardware' },
  general: { ar: 'الأعمال واللغات', en: 'Business & Languages' },
};

export const categoryLabel = (category: string, isAr: boolean): string => {
  const label = CATEGORY_LABELS[category];
  return label ? (isAr ? label.ar : label.en) : category;
};
