export function findProgrammeCourseRule(courseRulesData, programmeName = '') {
  const items = courseRulesData?.programme_course_rules || [];
  const target = String(programmeName || '').toLowerCase().trim();

  if (!target) return null;

  return (
    items.find((item) => String(item.programme_name || '').toLowerCase().trim() === target) ||
    items.find((item) => target.includes(String(item.programme_name || '').toLowerCase().trim())) ||
    null
  );
}