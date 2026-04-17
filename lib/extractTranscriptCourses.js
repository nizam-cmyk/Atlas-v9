export function extractTranscriptCourses(text = '') {
  const lines = String(text || '')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const courses = [];
  const seen = new Set();

  for (let i = 0; i < lines.length; i++) {
    const codeMatch = lines[i].match(/^([A-Z]{3,5}\s?\d{4})$/i);
    if (!codeMatch) continue;

    const code = codeMatch[1].replace(/\s+/g, '').toUpperCase();
    const title = lines[i + 1] || '';

    if (!title || /^[A-Z]{3,5}\s?\d{4}$/i.test(title)) continue;
    if (/page \d+ of \d+|partial academic transcripts|name |student id|programme|status/i.test(title)) continue;

    let credits = null;
    let grade = null;

    for (let j = i + 2; j <= Math.min(i + 8, lines.length - 1); j++) {
      const line = lines[j];

      if (credits == null) {
        const creditMatch = line.match(/^(\d{1,2})$/);
        if (creditMatch) {
          const val = parseInt(creditMatch[1], 10);
          if (val >= 0 && val <= 12) credits = val;
        }
      }

      if (grade == null) {
        const normalized = line.replace(/\s+/g, '').toUpperCase();
        if (/^(PASS|FAIL|A\+|A-|A|B\+|B-|B|C\+|C-|C|D\+|D-|D|F)$/.test(normalized)) {
          grade = normalized;
        }
      }

      if (credits != null && grade != null) break;
    }

    const key = `${code}::${title.toUpperCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      courses.push({
        code,
        title,
        credits,
        grade,
        passed: isPassingGrade(grade)
      });
    }
  }

  return courses;
}

function isPassingGrade(grade) {
  if (!grade) return null;
  const g = String(grade).toUpperCase();
  if (g === 'FAIL' || g === 'F') return false;
  return true;
}