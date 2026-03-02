#!/bin/bash
# =================================================================
# ApnaStack Sprint Extraction Complexity Analyzer
# =================================================================
# Usage:
#   bash scripts/extraction-analyzer.sh              # Analyze all sprints
#   bash scripts/extraction-analyzer.sh --sprint 03   # Analyze single sprint
#
# What it does:
#   1. Reads extraction source data per sprint
#   2. Calculates complexity multiplier based on source language
#   3. Outputs buffered time estimates
#   4. Warns if sprint has high-risk extraction patterns
# =================================================================

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ---- EXTRACTION COMPLEXITY DATA ----
# Format: SPRINT|TASK_COUNT|SOURCE_REPO|LANGUAGE|EXTRACTION_TYPE|BASE_DAYS
# Extraction types: DIRECT (copy+adapt), TRANSLATE (rewrite from other lang), PATTERN (study only)

SPRINT_DATA=(
  # Phase 0: Foundation
  "01|7|Chatwoot|Ruby|PATTERN|14"
  
  # Phase 1: CRM MVP
  "02|6|Chatwoot|Ruby|PATTERN|14"
  "03|6|Chatwoot+EspoCRM|Ruby+PHP|TRANSLATE|14"
  "04|6|Frappe CRM+Twenty|Python+TypeScript|TRANSLATE|14"
  "05|6|EspoCRM+Chatwoot|PHP+Ruby|TRANSLATE|14"
  "06|6|Chatwoot|Ruby|TRANSLATE|14"
  "07|6|Chatwoot+Whatomate|Ruby+Go|TRANSLATE|14"
  "08|5|Twenty+Chatwoot|TypeScript+Ruby|TRANSLATE|14"
  
  # Phase 2: Social & Marketing
  "09|7|Evolution API|TypeScript|DIRECT|14"
  "10|6|Postiz|TypeScript|PATTERN|14"
  "11|6|Postiz|TypeScript|PATTERN|14"
  "12|6|Postiz+Chatwoot|TypeScript+Ruby|TRANSLATE|14"
  
  # Phase 3: Advanced CRM
  "13|5|Chatwoot|Ruby|TRANSLATE|14"
  "14|5|Chatwoot+EspoCRM|Ruby+PHP|TRANSLATE|14"
  "15|5|Greenfield|N/A|PATTERN|14"
  "16|5|Chatwoot|Ruby|TRANSLATE|14"
  "17|5|Greenfield|N/A|PATTERN|14"
  
  # Phase 6: AI
  "18|6|Greenfield|N/A|PATTERN|14"
  "19|6|Greenfield|N/A|PATTERN|14"
  "20|5|Greenfield|N/A|PATTERN|14"
  "21|5|Greenfield|N/A|PATTERN|14"
  
  # Phase 7: SEO
  "22|6|Greenfield|N/A|PATTERN|14"
  "23|6|Greenfield|N/A|PATTERN|14"
  "24|5|Greenfield|N/A|PATTERN|14"
  
  # Phase 8: AI Orchestration
  "25|5|Greenfield|N/A|PATTERN|14"
  "26|5|Greenfield|N/A|PATTERN|14"
  "27|5|Greenfield|N/A|PATTERN|14"
  "28|5|Greenfield|N/A|PATTERN|14"
)

# Complexity multipliers by language
get_multiplier() {
  local lang="$1"
  local type="$2"
  
  case "$type" in
    DIRECT)   echo "1.0" ;;  # Same language, direct copy
    PATTERN)  echo "1.2" ;;  # Study only, write from scratch (greenfield-ish)
    TRANSLATE)
      case "$lang" in
        *TypeScript*)  echo "1.2" ;;  # Same language — easy
        *Ruby*)        echo "1.5" ;;  # Ruby → TypeScript — moderate
        *Python*)      echo "1.6" ;;  # Python → TypeScript — moderate-hard
        *Go*)          echo "1.7" ;;  # Go → TypeScript — hard
        *PHP*)         echo "1.8" ;;  # PHP → TypeScript — hardest
        *Ruby+PHP*)    echo "1.7" ;;  # Mixed — average of hardest
        *Ruby+Go*)     echo "1.6" ;;  # Mixed
        *Python+TypeScript*) echo "1.4" ;; # Mixed — partial direct
        *TypeScript+Ruby*)   echo "1.4" ;; # Mixed — partial direct
        *)             echo "1.5" ;;  # Default moderate
      esac
      ;;
    *) echo "1.5" ;;
  esac
}

get_risk_level() {
  local multiplier="$1"
  if (( $(echo "$multiplier >= 1.7" | bc -l) )); then
    echo -e "${RED}🔴 HIGH${NC}"
  elif (( $(echo "$multiplier >= 1.4" | bc -l) )); then
    echo -e "${YELLOW}🟡 MEDIUM${NC}"
  else
    echo -e "${GREEN}🟢 LOW${NC}"
  fi
}

# ---- MAIN ----
FILTER_SPRINT="${2:-all}"
TOTAL_BASE=0
TOTAL_BUFFERED=0

echo ""
echo -e "${BOLD}================================================================${NC}"
echo -e "${BOLD}📊 ApnaStack Sprint Extraction Complexity Report${NC}"
echo -e "${BOLD}================================================================${NC}"
echo ""
printf "%-8s %-25s %-12s %-10s %-10s %-12s %-10s\n" \
  "Sprint" "Source" "Language" "Type" "Base" "Buffered" "Risk"
echo "-------- ------------------------- ------------ ---------- ---------- ------------ ----------"

for entry in "${SPRINT_DATA[@]}"; do
  IFS='|' read -r sprint tasks source lang type base_days <<< "$entry"
  
  # Filter if specific sprint requested
  if [[ "$FILTER_SPRINT" != "all" ]] && [[ "$sprint" != "$FILTER_SPRINT" ]]; then
    continue
  fi
  
  multiplier=$(get_multiplier "$lang" "$type")
  buffered=$(echo "$base_days * $multiplier" | bc -l | xargs printf "%.0f")
  risk=$(get_risk_level "$multiplier")
  
  TOTAL_BASE=$((TOTAL_BASE + base_days))
  TOTAL_BUFFERED=$((TOTAL_BUFFERED + buffered))
  
  printf "%-8s %-25s %-12s %-10s %-10s %-12s %b\n" \
    "$sprint" "$source" "$lang" "$type" "${base_days}d" "${buffered}d" "$risk"
done

echo ""
echo "-------- ------------------------- ------------ ---------- ---------- ------------ ----------"
printf "%-8s %-25s %-12s %-10s %-10s %-12s\n" \
  "TOTAL" "" "" "" "${TOTAL_BASE}d" "${TOTAL_BUFFERED}d"

BUFFER_DAYS=$((TOTAL_BUFFERED - TOTAL_BASE))
echo ""
echo -e "${BOLD}📋 Summary:${NC}"
echo "   Base estimate:     ${TOTAL_BASE} days ($(( TOTAL_BASE / 7 )) weeks)"
echo "   Buffered estimate: ${TOTAL_BUFFERED} days ($(( TOTAL_BUFFERED / 7 )) weeks)"
echo "   Buffer added:      ${BUFFER_DAYS} days ($(( BUFFER_DAYS / 7 )) weeks)"
echo ""

# ---- WARNINGS ----
echo -e "${BOLD}⚠️  High-Risk Sprints (need extra attention):${NC}"
for entry in "${SPRINT_DATA[@]}"; do
  IFS='|' read -r sprint tasks source lang type base_days <<< "$entry"
  
  if [[ "$FILTER_SPRINT" != "all" ]] && [[ "$sprint" != "$FILTER_SPRINT" ]]; then
    continue
  fi
  
  multiplier=$(get_multiplier "$lang" "$type")
  if (( $(echo "$multiplier >= 1.5" | bc -l) )); then
    buffered=$(echo "$base_days * $multiplier" | bc -l | xargs printf "%.0f")
    extra=$((buffered - base_days))
    echo -e "   Sprint $sprint: ${YELLOW}+${extra} days buffer${NC} — $lang → TypeScript ($source)"
  fi
done

echo ""
echo -e "${BOLD}💡 Tips for high-risk sprints:${NC}"
echo "   1. Start with the DB schema/Prisma models (fastest part)"
echo "   2. Build the API endpoints with mock data first"
echo "   3. Reference source repo ONLY for business rules, not code structure"
echo "   4. Skip non-MVP features — tag with TODO for later sprints"
echo ""
