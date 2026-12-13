import coursesInfo from "../components/syllabus-data/courses-info.json";

/**
 * Course catalogue used by the "Find your subject" quick-fill on the
 * contribute form. It merges two sources:
 *   1. the syllabus index (courses-info.json) — authoritative title/semester
 *   2. metadata of papers already in the DB (GET /papers) — covers subjects
 *      that are not in the syllabus yet
 *
 * Entry shape: { code, title, semester, aliases[], paperCount, source }
 */

const collapse = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

/** "CSIC 101" / "csic101 " / "CSIC-101" -> "CSIC101" (grouping key). */
export const codeKey = (s) =>
  collapse(s).replace(/\s*\(.*\)\s*$/, "").toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Display form used everywhere else in the app: hyphenated + uppercase. */
export const formatCode = (s) => {
  const base = collapse(s).replace(/\s*\(.*\)\s*$/, "").toUpperCase().replace(/[\s_]+/g, "");
  const m = base.match(/^([A-Z]+)-?(\d.*)$/);
  return m ? `${m[1]}-${m[2]}` : base;
};

/** 3 / "3" / "2nd" -> "2"; anything that isn't a single semester 1-8 ("Odd/Even", "1st-6th ...") -> "". */
const toSemester = (v) => {
  const m = String(v ?? "").trim().match(/^([1-8])(?:st|nd|rd|th)?$/i);
  return m ? m[1] : "";
};

/** Most frequent value of `values` (case-insensitive), original casing kept. */
const mostCommon = (values) => {
  const tally = new Map();
  for (const v of values) {
    const k = v.toLowerCase();
    const cur = tally.get(k);
    if (cur) cur.n += 1;
    else tally.set(k, { v, n: 1 });
  }
  let best = null;
  for (const e of tally.values()) if (!best || e.n > best.n) best = e;
  return best ? best.v : "";
};

export function buildCourseCatalog(papers = []) {
  // Group DB papers by normalized code.
  const byCode = new Map();
  for (const p of Array.isArray(papers) ? papers : []) {
    const key = codeKey(p?.subjectCode);
    if (!key) continue;
    let g = byCode.get(key);
    if (!g) byCode.set(key, (g = { subjects: [], sems: [], rawCodes: [] }));
    const subject = collapse(p.subject || p.title);
    if (subject) g.subjects.push(subject);
    if (toSemester(p.sem)) g.sems.push(toSemester(p.sem));
    g.rawCodes.push(formatCode(p.subjectCode));
  }

  const entries = [];
  const seenSyllabus = new Set();

  // 1. Syllabus courses (one row per distinct code+title; codes can repeat across branches).
  for (const c of coursesInfo) {
    const code = formatCode(c["Course Code"]);
    const title = collapse(c["Course Title"]);
    if (!code || !title) continue;
    const dedupe = `${code}|${title.toLowerCase()}`;
    if (seenSyllabus.has(dedupe)) continue;
    seenSyllabus.add(dedupe);

    const g = byCode.get(codeKey(code));
    entries.push({
      code,
      title,
      semester: toSemester(c.semester) || (g ? mostCommon(g.sems) : ""),
      aliases: g ? [...new Set(g.subjects)] : [],
      paperCount: g ? g.subjects.length : 0,
      source: "syllabus",
    });
  }

  // 2. Codes that exist only in uploaded papers.
  const syllabusKeys = new Set(entries.map((e) => codeKey(e.code)));
  for (const [key, g] of byCode) {
    if (syllabusKeys.has(key)) continue;
    entries.push({
      code: mostCommon(g.rawCodes),
      title: mostCommon(g.subjects),
      semester: mostCommon(g.sems),
      aliases: [...new Set(g.subjects)],
      paperCount: g.subjects.length,
      source: "papers",
    });
  }

  return entries.filter((e) => e.code && e.title);
}

/** Rank catalogue entries against a free-text query (code, title or nickname). */
export function searchCourses(catalog, query, limit = 8) {
  const q = collapse(query).toLowerCase();
  if (q.length < 2) return [];
  const tokens = q.split(" ");
  const qKey = codeKey(q);

  const scored = [];
  for (const e of catalog) {
    const code = e.code.toLowerCase();
    const codeNoDash = codeKey(e.code).toLowerCase();
    const title = e.title.toLowerCase();
    const hay = `${code} ${codeNoDash} ${title} ${e.aliases.join(" ").toLowerCase()}`;
    if (!tokens.every((t) => hay.includes(t))) continue;

    let score = 0;
    if (qKey && codeKey(e.code).startsWith(qKey)) score += 100;
    else if (code.includes(q)) score += 60;
    if (title.startsWith(q)) score += 80;
    else if (title.includes(q)) score += 40;
    score += Math.min(e.paperCount, 20) / 4; // popular subjects first on ties
    if (e.source === "syllabus") score += 2;
    scored.push([score, e]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].code.localeCompare(b[1].code));
  return scored.slice(0, limit).map(([, e]) => e);
}

/** Calendar year, as a string, for the Year field default. */
export const defaultPaperYear = () => String(new Date().getFullYear());
