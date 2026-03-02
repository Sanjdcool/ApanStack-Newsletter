/**
 * Rule-based email spam score engine.
 *
 * Returns a score from 0 (clean) to 10 (almost certainly flagged)
 * along with a list of human-readable issues and a boolean verdict.
 *
 * Rules are modelled after common SpamAssassin heuristics, ESP
 * reputation filters, and Gmail's spam classifier signals.
 */

// ─── Types ───────────────────────────────────────────────────────

export interface SpamIssue {
  rule: string;
  message: string;
  /** Points this rule adds to the score (already capped per-rule). */
  points: number;
  severity: "low" | "medium" | "high";
}

export interface SpamScoreResult {
  /** Composite score, 0-10 (clamped). */
  score: number;
  issues: SpamIssue[];
  /** true when score ≥ 7 */
  isProbablySpam: boolean;
}

// ─── Weighted spam trigger words ─────────────────────────────────
// Each entry: [pattern (case-insensitive), points, severity]

const SPAM_TRIGGER_WORDS: [RegExp, number, "low" | "medium" | "high"][] = [
  // Urgency / pressure
  [/\burgent\b/i, 1.5, "high"],
  [/\bact now\b/i, 1.5, "high"],
  [/\blimited time\b/i, 1.0, "medium"],
  [/\bexpires?\b/i, 0.5, "low"],
  [/\bimmediately\b/i, 0.5, "low"],
  [/\bhurry\b/i, 0.8, "medium"],
  [/\bdon'?t miss\b/i, 0.5, "low"],
  [/\blast chance\b/i, 1.0, "medium"],
  [/\bfinal notice\b/i, 1.2, "high"],

  // Money / offers
  [/\bfree\b/i, 1.0, "medium"],
  [/\bcash\b/i, 0.8, "medium"],
  [/\bdiscount\b/i, 0.6, "low"],
  [/\bcheap\b/i, 0.8, "medium"],
  [/\bbargain\b/i, 0.6, "low"],
  [/\bsave (?:big|money|now|\$|€|£)/i, 0.8, "medium"],
  [/\bdouble your\b/i, 1.0, "medium"],
  [/\bearn (?:extra|money|cash)\b/i, 1.0, "medium"],
  [/\bmake money\b/i, 1.2, "high"],
  [/\bno cost\b/i, 0.8, "medium"],
  [/\b(?:100|50)% (?:free|off)\b/i, 1.5, "high"],
  [/\bprice\s*slash/i, 0.6, "low"],

  // Action verbs / calls to action
  [/\bclick (?:here|now|below)\b/i, 1.5, "high"],
  [/\bbuy now\b/i, 1.2, "high"],
  [/\border now\b/i, 1.0, "medium"],
  [/\bsign up free\b/i, 0.6, "low"],
  [/\bsubscribe now\b/i, 0.5, "low"],
  [/\bcall now\b/i, 1.0, "medium"],
  [/\bapply now\b/i, 0.5, "low"],

  // Winner / prize
  [/\bcongratulations?\b/i, 1.5, "high"],
  [/\bwinner\b/i, 1.5, "high"],
  [/\byou(?:'ve| have)? (?:been selected|won)\b/i, 2.0, "high"],
  [/\bprize\b/i, 1.2, "high"],
  [/\breward\b/i, 0.5, "low"],
  [/\bclaim your\b/i, 1.2, "high"],

  // Trust manipulation
  [/\bguaranteed?\b/i, 0.8, "medium"],
  [/\brisk.?free\b/i, 1.0, "medium"],
  [/\bno obligation\b/i, 0.8, "medium"],
  [/\bno strings\b/i, 0.6, "low"],
  [/\b100% satisfaction\b/i, 0.6, "low"],
  [/\bspecial promotion\b/i, 0.8, "medium"],

  // Pharmaceutical / adult  (common spam topics)
  [/\bviagra\b/i, 2.0, "high"],
  [/\bpharmac?y\b/i, 0.8, "medium"],
  [/\bweight loss\b/i, 0.8, "medium"],
  [/\bdiet pill/i, 1.0, "medium"],
  [/\benlarge/i, 1.5, "high"],

  // Financial
  [/\bbitcoin\b/i, 0.6, "low"],
  [/\bcrypto(?:currency)?\b/i, 0.5, "low"],
  [/\bforex\b/i, 0.8, "medium"],
  [/\binvestment opportunity\b/i, 1.0, "medium"],
  [/\bmortgage rate/i, 0.8, "medium"],
  [/\bdebt (?:relief|free|consolidat)/i, 1.0, "medium"],
  [/\bcredit score/i, 0.5, "low"],

  // Deception / obfuscation
  [/\bthis is not spam\b/i, 2.0, "high"],
  [/\bthis (?:is|isn'?t) (?:a )?(?:scam|hoax)/i, 1.5, "high"],
  [/\bdear (?:friend|sir|madam|customer)\b/i, 1.0, "medium"],
];

// ─── Helpers ─────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/gi, " ").replace(/\s+/g, " ").trim();
}

function countLinks(html: string): number {
  return (html.match(/<a\s[^>]*href\s*=/gi) || []).length;
}

function countImages(html: string): number {
  return (html.match(/<img\s/gi) || []).length;
}

// ─── Scoring engine ──────────────────────────────────────────────

export function calculateSpamScore(input: {
  subjectLine: string;
  htmlContent: string;
  textContent?: string;
}): SpamScoreResult {
  const issues: SpamIssue[] = [];
  const { subjectLine, htmlContent } = input;
  const bodyText = stripHtml(htmlContent);

  // Combined text to scan against trigger-word list
  const combinedText = `${subjectLine} ${bodyText}`;

  // ── 1. Trigger-word scan (cap at 6 pts from words alone) ──────

  let wordPoints = 0;
  const MAX_WORD_POINTS = 6;

  for (const [pattern, pts, severity] of SPAM_TRIGGER_WORDS) {
    if (wordPoints >= MAX_WORD_POINTS) break;
    const matches = combinedText.match(new RegExp(pattern, "gi"));
    if (matches && matches.length > 0) {
      // Award points once per unique word hit (not per occurrence)
      const awarded = Math.min(pts, MAX_WORD_POINTS - wordPoints);
      wordPoints += awarded;
      issues.push({
        rule: "trigger-word",
        message: `Contains spam trigger phrase "${matches[0]}"`,
        points: awarded,
        severity,
      });
    }
  }

  // ── 2. ALL CAPS percentage in subject ─────────────────────────

  if (subjectLine.length > 4) {
    const letters = subjectLine.replace(/[^a-zA-Z]/g, "");
    const upperLetters = letters.replace(/[^A-Z]/g, "");
    if (letters.length > 0) {
      const capsRatio = upperLetters.length / letters.length;
      if (capsRatio > 0.6) {
        const pts = capsRatio > 0.8 ? 2 : 1;
        issues.push({
          rule: "caps-subject",
          message: `Subject line is ${Math.round(capsRatio * 100)}% UPPERCASE`,
          points: pts,
          severity: pts >= 2 ? "high" : "medium",
        });
      }
    }
  }

  // ── 3. ALL CAPS percentage in body ────────────────────────────

  if (bodyText.length > 20) {
    const letters = bodyText.replace(/[^a-zA-Z]/g, "");
    const upperLetters = letters.replace(/[^A-Z]/g, "");
    if (letters.length > 0) {
      const capsRatio = upperLetters.length / letters.length;
      if (capsRatio > 0.4) {
        const pts = capsRatio > 0.7 ? 1.5 : 0.8;
        issues.push({
          rule: "caps-body",
          message: `Body text is ${Math.round(capsRatio * 100)}% UPPERCASE`,
          points: pts,
          severity: pts >= 1.5 ? "high" : "medium",
        });
      }
    }
  }

  // ── 4. Excessive exclamation marks ────────────────────────────

  const subjectBangs = (subjectLine.match(/!/g) || []).length;
  if (subjectBangs >= 2) {
    const pts = subjectBangs >= 4 ? 2 : 1;
    issues.push({
      rule: "exclamation-subject",
      message: `Subject has ${subjectBangs} exclamation mark${subjectBangs > 1 ? "s" : ""}`,
      points: pts,
      severity: pts >= 2 ? "high" : "medium",
    });
  }

  const bodyBangs = (bodyText.match(/!/g) || []).length;
  const bodyWords = bodyText.split(/\s+/).length;
  if (bodyWords > 10 && bodyBangs / bodyWords > 0.05) {
    issues.push({
      rule: "exclamation-body",
      message: "Body contains excessive exclamation marks",
      points: 0.8,
      severity: "medium",
    });
  }

  // ── 5. Text-to-link ratio ─────────────────────────────────────

  const linkCount = countLinks(htmlContent);
  if (linkCount > 0) {
    const wordsPerLink = bodyWords / linkCount;
    if (wordsPerLink < 20 && linkCount > 3) {
      const pts = wordsPerLink < 10 ? 1.5 : 0.8;
      issues.push({
        rule: "link-ratio",
        message: `High link density: ${linkCount} links for ${bodyWords} words`,
        points: pts,
        severity: pts >= 1.5 ? "high" : "medium",
      });
    }
  }

  // ── 6. Image-heavy email ──────────────────────────────────────

  const imageCount = countImages(htmlContent);
  if (imageCount > 0 && bodyWords < 50) {
    issues.push({
      rule: "image-heavy",
      message: `Email is image-heavy (${imageCount} image${imageCount > 1 ? "s" : ""}) with little text`,
      points: 1.0,
      severity: "medium",
    });
  }

  // ── 7. Missing plain-text version ─────────────────────────────

  if (!input.textContent?.trim() && htmlContent.trim()) {
    issues.push({
      rule: "no-plain-text",
      message: "No plain-text version provided (multipart/alternative recommended)",
      points: 0.5,
      severity: "low",
    });
  }

  // ── 8. Very short body ────────────────────────────────────────

  if (bodyText.length > 0 && bodyText.length < 50) {
    issues.push({
      rule: "short-body",
      message: "Email body is very short — ESPs may flag this",
      points: 0.5,
      severity: "low",
    });
  }

  // ── 9. Subject starts with "Re:" or "Fwd:" (deceptive framing)──

  if (/^(?:re|fwd?):/i.test(subjectLine.trim())) {
    issues.push({
      rule: "deceptive-reply",
      message: "Subject starts with Re:/Fwd: — looks like a fake reply",
      points: 1.5,
      severity: "high",
    });
  }

  // ── 10. Dollar / currency signs in subject ────────────────────

  const currencyInSubject = (subjectLine.match(/[\$€£¥₹]/g) || []).length;
  if (currencyInSubject >= 2) {
    issues.push({
      rule: "currency-subject",
      message: `Subject contains ${currencyInSubject} currency symbols`,
      points: 1.0,
      severity: "medium",
    });
  }

  // ── 11. Suspicious URL patterns in body ───────────────────────

  // Look for URL shorteners or IP-based links  (common in phishing)
  const suspiciousUrls = htmlContent.match(
    /href=["']https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/gi
  );
  if (suspiciousUrls && suspiciousUrls.length > 0) {
    issues.push({
      rule: "suspicious-urls",
      message: `Contains ${suspiciousUrls.length} suspicious/shortened URL${suspiciousUrls.length > 1 ? "s" : ""}`,
      points: 1.5,
      severity: "high",
    });
  }

  // ── 12. Hidden text (white-on-white, font-size:0, display:none) ─

  if (
    /style\s*=\s*["'][^"']*(?:font-size\s*:\s*0|display\s*:\s*none|color\s*:\s*(?:#fff|white|#ffffff))/i.test(
      htmlContent
    )
  ) {
    issues.push({
      rule: "hidden-text",
      message: "HTML may contain hidden text (font-size:0, display:none, or white text)",
      points: 2.0,
      severity: "high",
    });
  }

  // ── Compute final score ───────────────────────────────────────

  const rawScore = issues.reduce((sum, i) => sum + i.points, 0);
  const score = Math.round(Math.min(rawScore, 10) * 10) / 10; // clamp 0-10, one decimal

  return {
    score,
    issues: issues.sort((a, b) => b.points - a.points), // worst first
    isProbablySpam: score >= 7,
  };
}
