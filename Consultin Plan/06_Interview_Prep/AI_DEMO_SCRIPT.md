# AI Demo Script

> **Purpose:** Step-by-step script for demonstrating Letterstack's AI features in interviews.

---

## 1. Demo Overview

| Attribute | Value |
|-----------|-------|
| **Duration** | 5-7 minutes |
| **Audience** | Technical interviewers, product leaders |
| **Goal** | Show working AI features, explain architecture, highlight decisions |

### Demo Flow

```
INTRO (30s) → QUICK READ (2min) → BYOK (1.5min) → JOB MATCH (2min) → WRAP (1min)
```

---

## 2. Pre-Demo Setup

### Checklist (5 min before)

- [ ] Letterstack running locally or deployed
- [ ] Test account with newsletters loaded
- [ ] BYOK API keys ready (OpenAI, Gemini)
- [ ] Job seeker profile populated
- [ ] Network stable (or have video backup)

### Backup Plan

If live demo fails:
1. Switch to pre-recorded video (save in Downloads)
2. Walk through architecture diagrams
3. Show code snippets in VS Code

---

## 3. Demo Script

### Part 1: Introduction (30 seconds)

**SAY:**
> "I'll show you Letterstack's AI features in action. We have three core AI capabilities: Quick Read summaries, Bring-Your-Own-Key AI customization, and Job Matching. Let me walk you through each."

---

### Part 2: Quick Read Demo (2 minutes)

**ACTION:** Navigate to a newsletter article

**SAY:**
> "This is a newsletter from [Newsletter Name]. It's 2,000 words—normally takes 8 minutes to read."

**ACTION:** Click "Quick Read" button

**SAY:**
> "Quick Read uses AI to generate a 30-second summary. Watch the timing..."

**WAIT:** Summary appears (should be <3 seconds)

**SAY:**
> "Done in [X] seconds. Let me explain what's happening under the hood..."

**POINT TO SUMMARY:**
> "The AI generates:
> - 3-5 key bullet points (the main takeaways)
> - Key insights (what's notable about this content)
> - Action items (what you could do with this information)
> 
> The architecture is a multi-agent system. A Content Curator agent receives the article, extracts text, calls the AI provider, and formats the response. Everything is async—the summary is cached for subsequent reads."

**PAUSE FOR QUESTIONS**

---

### Part 3: BYOK Demo (1.5 minutes)

**ACTION:** Navigate to Settings → AI Keys

**SAY:**
> "This is our BYOK—Bring Your Own Key—feature. Most AI platforms eat the API costs. At scale, that's $150,000 per month for us. We solved this architecturally."

**ACTION:** Show API key input fields (OpenAI, Gemini, Claude)

**SAY:**
> "Users enter their own API keys. The keys are encrypted with AES-256 before storage—master key lives in Azure Key Vault. At runtime, we decrypt, call the API, and immediately dispose of the decrypted key."

**ACTION:** Toggle between providers

**SAY:**
> "Users can switch providers anytime. We have an abstraction layer—each provider implements a common interface. This means no vendor lock-in and users control their costs.
>
> For users without keys, we offer platform-managed AI in the premium tier. But power users—about 30% so far—prefer BYOK for cost control and privacy."

**PAUSE FOR QUESTIONS**

---

### Part 4: Job Matching Demo (2 minutes)

**ACTION:** Navigate to Career → My Profile

**SAY:**
> "Job Matching connects newsletter reading to career outcomes. Here's my job seeker profile—skills, experience, preferences."

**ACTION:** Navigate to Jobs → Matches

**SAY:**
> "The Job Matcher agent analyzes my profile against job listings. Watch the match scores..."

**POINT TO MATCHES:**
> "Each job has a match score (0-100). This one is 87%—let me show why."

**ACTION:** Click on a match to show breakdown

**SAY:**
> "The breakdown shows:
> - Skills match (8/10 skills align)
> - Experience match (seniority level correct)
> - Culture signals (from newsletter reading patterns)
> 
> The AI uses the jobs I've read about, newsletters I follow, and explicit preferences to weight the matching algorithm. More reading = better matches. This creates a data flywheel."

**PAUSE FOR QUESTIONS**

---

### Part 5: Wrap-Up (1 minute)

**SAY:**
> "Quick recap: Quick Read saves 70% reading time, BYOK eliminates our AI costs while giving users control, and Job Matching turns reading into career action.
>
> All three features share the same multi-agent architecture. The Orchestrator routes requests to specialized agents—Content Curator, Job Matcher—each optimized for its task.
>
> Happy to dive deeper into any component."

---

## 4. Anticipated Questions

### Architecture Questions

| Question | Answer |
|----------|--------|
| "How long does Quick Read take?" | "Target <3 seconds. Average is 1.8s. We cache results so repeat reads are instant." |
| "How do you handle rate limits?" | "Per-user, per-provider throttling. Queue overflow goes to fallback provider or simple extraction." |
| "What if the AI fails?" | "Graceful degradation: retry once, then fallback to rule-based extraction, then show raw article with error message." |

### BYOK Questions

| Question | Answer |
|----------|--------|
| "How are keys stored?" | "AES-256-GCM encrypted, master key in Azure Key Vault with HSM backing, decrypted only at runtime." |
| "What if a key is compromised?" | "Keys never logged, held only in memory. Users can rotate keys anytime. We have audit logs for key usage." |
| "Why not just use a cheaper model?" | "We do offer that option, but BYOK gives users full control—some want GPT-4, some want Gemini Flash. User choice." |

### Product Questions

| Question | Answer |
|----------|--------|
| "What's your conversion rate?" | "Early data: 8% free→premium, primarily driven by AI feature gating." |
| "How accurate is job matching?" | "We target 70%+ user satisfaction on top 10 matches. Currently at 68%, iterating on prompt engineering." |

---

## 5. Demo Tips

### Do's

✅ Keep it conversational, not scripted
✅ Pause for questions after each section
✅ Relate features to interviewer's context
✅ Have backup (video, screenshots)
✅ Time yourself—stay under 7 minutes

### Don'ts

❌ Rush through features
❌ Read from notes during demo
❌ Apologize for bugs (pivot gracefully)
❌ Go off on tangents (save for Q&A)
❌ Demo features that aren't stable

---

## 6. Demo Variants

### For Technical Audience (AI Architect)

- Spend more time on architecture diagrams
- Show code snippets (provider abstraction)
- Discuss prompt engineering details

### For Product Audience (AI PM)

- Focus on user flow and value prop
- Show metrics dashboards
- Discuss A/B testing results

### For Business Audience (Consultant/VC)

- Emphasize cost savings ($150K/month)
- Show competitive positioning
- Discuss revenue model

---

**Next:** [QUICK_REFERENCE_CARD.md](./QUICK_REFERENCE_CARD.md) | **Back:** [ROLE_SPECIFIC_PREP.md](./ROLE_SPECIFIC_PREP.md)
