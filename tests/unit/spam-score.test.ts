import { describe, it, expect } from "vitest";
import { calculateSpamScore } from "@/lib/spam-score";

const clean = {
  subjectLine: "Our weekly newsletter is ready",
  htmlContent: "<p>Here is the latest content from our publication. We hope you enjoy reading it.</p>",
  // Include textContent so rule #7 (no-plain-text) does not fire
  textContent: "Here is the latest content from our publication. We hope you enjoy reading it.",
};

describe("calculateSpamScore — clean content", () => {
  it("returns low score for clean content", () => {
    const result = calculateSpamScore(clean);
    expect(result.score).toBeLessThan(3);
  });

  it("returns isProbablySpam = false for clean content", () => {
    const result = calculateSpamScore(clean);
    expect(result.isProbablySpam).toBe(false);
  });

  it("returns zero issues for genuinely clean content", () => {
    const result = calculateSpamScore(clean);
    expect(result.issues.length).toBe(0);
  });
});

describe("calculateSpamScore — spam triggers", () => {
  it("detects 'WINNER' trigger word", () => {
    const result = calculateSpamScore({
      subjectLine: "You are a WINNER",
      htmlContent: "<p>Congratulations, you have won a prize!</p>",
    });
    expect(result.score).toBeGreaterThan(3);
    expect(result.issues.some((i) => i.rule === "trigger-word")).toBe(true);
  });

  it("detects 'click here' trigger phrase", () => {
    const result = calculateSpamScore({
      subjectLine: "Special deal inside",
      htmlContent: "<p>Click here now to claim your free offer!</p>",
    });
    expect(result.issues.some((i) => i.rule === "trigger-word")).toBe(true);
  });

  it("detects ALL CAPS subject line", () => {
    const result = calculateSpamScore({
      subjectLine: "ACT NOW BUY TODAY",
      htmlContent: "<p>Some normal body text here that is fine.</p>",
    });
    expect(result.issues.some((i) => i.rule === "caps-subject")).toBe(true);
  });

  it("'this is not spam' scores very high", () => {
    const result = calculateSpamScore({
      subjectLine: "This is not spam",
      htmlContent: "<p>This is not spam. Guaranteed. Act now!</p>",
    });
    expect(result.score).toBeGreaterThan(4);
  });

  it("multiple triggers push score toward maximum", () => {
    const result = calculateSpamScore({
      subjectLine: "FREE WINNER URGENT!!! ACT NOW!!!",
      htmlContent:
        "<p>YOU HAVE WON A PRIZE! Click here now! Buy now! Make money fast! " +
        "100% free! Guaranteed! Claim your reward! Dear friend, risk-free!</p>",
    });
    expect(result.score).toBeGreaterThanOrEqual(7);
    expect(result.isProbablySpam).toBe(true);
  });
});

describe("calculateSpamScore — score boundaries", () => {
  it("score is always between 0 and 10", () => {
    const extreme = calculateSpamScore({
      subjectLine: "FREE WINNER URGENT ACT NOW CONGRATULATIONS YOU HAVE WON!!!!!!",
      htmlContent:
        "<p>BUY NOW CLICK HERE MAKE MONEY FAST GUARANTEED RISK-FREE DISCOUNT FREE " +
        "PRIZE WINNER SELECTED SPECIAL PROMOTION DEBT RELIEF INVESTMENT OPPORTUNITY</p>",
    });
    expect(extreme.score).toBeGreaterThanOrEqual(0);
    expect(extreme.score).toBeLessThanOrEqual(10);
  });

  it("isProbablySpam is true when score >= 7", () => {
    const result = calculateSpamScore({
      subjectLine: "FREE WINNER URGENT!!!",
      htmlContent:
        "<p>YOU HAVE WON! Click here now! Make money! Buy now! Congratulations! " +
        "Guaranteed! Claim your reward! Risk-free! Act now!</p>",
    });
    if (result.score >= 7) {
      expect(result.isProbablySpam).toBe(true);
    } else {
      expect(result.isProbablySpam).toBe(false);
    }
  });
});

describe("calculateSpamScore — HTML stripping", () => {
  it("trigger words inside HTML tags are still detected", () => {
    const result = calculateSpamScore({
      subjectLine: "Newsletter",
      htmlContent: "<p><strong>Click here</strong> to claim your <em>FREE</em> prize!</p>",
    });
    expect(result.issues.some((i) => i.rule === "trigger-word")).toBe(true);
  });
});
