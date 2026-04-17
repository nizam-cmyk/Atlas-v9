function normCode(code = '') {
  return String(code || '').replace(/\s+/g, '').toUpperCase();
}

export function auditGraduation({
  transcript = null,
  programmeRule = null
} = {}) {
  if (!transcript) {
    return {
      success: false,
      reason: 'No transcript data available.'
    };
  }

  if (!programmeRule) {
    return {
      success: false,
      reason: 'No programme curriculum rule available.'
    };
  }

  const completedCourses = (transcript.courses || [])
    .filter((c) => c && c.code && c.passed !== false)
    .map((c) => normCode(c.code));

  const completedSet = new Set(completedCourses);

  const requiredCourses = (programmeRule.required_courses || []).map(normCode);
  const missingCourses = requiredCourses.filter((code) => !completedSet.has(code));

  const requiredComponents = programmeRule.required_components || [];
  const missingComponents = [];

  for (const component of requiredComponents) {
    const type = component?.type || '';
    const codes = (component?.codes || []).map(normCode);

    if (type === 'course_group_any_one') {
      const hit = codes.some((code) => completedSet.has(code));
      if (!hit) {
        missingComponents.push(component.label || 'Required course group');
      }
      continue;
    }

    if (type === 'all_courses_required') {
      const allHit = codes.every((code) => completedSet.has(code));
      if (!allHit) {
        missingComponents.push(component.label || 'Required course component');
      }
      continue;
    }
  }

  const requiredCredits = programmeRule.required_total_credits ?? null;
  const creditsCompleted = transcript.creditsCompleted ?? null;
  const creditsSatisfied =
    requiredCredits == null || creditsCompleted == null
      ? null
      : creditsCompleted >= requiredCredits;

  const allRequiredCoursesCompleted = missingCourses.length === 0;
  const allRequiredComponentsCompleted = missingComponents.length === 0;

  const graduationReady =
    allRequiredCoursesCompleted &&
    allRequiredComponentsCompleted &&
    (creditsSatisfied !== false);

  return {
    success: true,
    programme: transcript.programme || programmeRule.programme_name || null,
    creditsCompleted,
    requiredCredits,
    creditsSatisfied,
    allRequiredCoursesCompleted,
    allRequiredComponentsCompleted,
    missingCourses,
    missingComponents,
    graduationReady
  };
}