/**
 * Format approximate salary/pay range instead of raw pay levels (Pay Level 10 / Pay Level 6).
 * Strips long explanatory parentheticals so text never leaks out of boxes.
 */
export function getApproximatePayRange(opp) {
  if (!opp) return '₹45k – ₹90k/mo';
  
  if (opp.salary_range && opp.salary_range.trim()) {
    // 1. Take part before any parenthetical explanation like "(Plus Railway travel pass...)" or "(Gross approx)"
    let clean = opp.salary_range.split('(')[0].trim();
    
    // 2. Clean out /month, /month gross, /gross
    clean = clean
      .replace(/\/month\s*gross/gi, '')
      .replace(/\/month/gi, '')
      .replace(/\/gross/gi, '')
      .replace(/approx/gi, '')
      .trim();

    // 3. Append concise /mo if not present
    if (!clean.includes('/mo')) {
      clean += '/mo';
    }

    return clean;
  }

  // Fallbacks if salary_range string is not explicitly set
  const level = (opp.pay_level || '').toLowerCase();
  if (level.includes('level 10')) return '₹85,000 – ₹1.77L/mo';
  if (level.includes('level 9')) return '₹75,000 – ₹1.60L/mo';
  if (level.includes('level 8')) return '₹70,000 – ₹1.51L/mo';
  if (level.includes('level 7')) return '₹60,000 – ₹1.42L/mo';
  if (level.includes('level 6')) return '₹48,000 – ₹1.12L/mo';
  if (level.includes('level 5')) return '₹38,000 – ₹92,000/mo';
  if (level.includes('level 4')) return '₹32,000 – ₹81,000/mo';
  if (level.includes('level 2')) return '₹24,000 – ₹63,000/mo';

  return '₹45,000 – ₹95,000/mo';
}

/**
 * Format date cleanly to avoid awkward hyphen breaks (e.g. "04 Oct 2026" instead of "2026-10- / 04")
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'TBA';
  try {
    const parts = dateStr.trim().split('-');
    if (parts.length === 3) {
      const [year, month, day] = parts;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIdx = parseInt(month, 10) - 1;
      const mName = months[mIdx] || month;
      return `${day} ${mName} ${year}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}
