#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================
user_problem_statement: "Pindahkan project dari GitHub (guildquest-academy / 'Class of Guild') ke Emergent agar bisa diedit dan dikembangkan."

## Migration Notes (main agent)
- Source: GitHub repo guildquest-academy — a Vite + React + TypeScript + shadcn/ui app (Lovable-generated).
- Backend/data/auth: uses SUPABASE (external, keys in frontend/.env: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_SUPABASE_PROJECT_ID).
- The local FastAPI/Mongo backend is the default template and is NOT used by the app currently.
- Changes made to run on Emergent:
  1. Added "start" script to frontend/package.json -> "vite --host 0.0.0.0 --port 3000"
  2. Updated frontend/vite.config.ts: host 0.0.0.0, port 3000, allowedHosts: true, HMR wss:443, usePolling.
  3. Installed frontend deps with `yarn install --ignore-engines` (supabase-js requires Node>=22, we run Node 20 — runs in browser so engine check ignored).
  4. Fixed index.css @import ordering (fonts import moved above @tailwind directives).
- Status: Frontend RUNNING on :3000, renders correctly (verified via screenshot). App is fully editable/developable.

## Feature: Auto Libur Nasional Indonesia + Cuti Bersama (main agent)
- New file: frontend/src/lib/nationalHolidays.ts — fetches Indonesian national holidays for current year from public key-less source (raw.githubusercontent.com/guangrei/APIHariLibur_V2/holidays.json, CORS *). Classifies each as "national" or "cuti_bersama" (summary contains "Cuti Bersama"). Fails gracefully (returns []) on offline/API error.
- HolidayContext.tsx: merges manual (Supabase 'holidays' table) + national (non-deletable) + cuti_bersama (deletable). Holiday.type added; id is number|string ("auto-<date>" for auto entries).
  - removeHoliday(number) -> delete manual DB row; removeHoliday("auto-<date>") -> add date to excluded_holidays persisted via storage.updateGameState (works guest localStorage + cloud game_state).
- Admin.tsx PengaturanLibur: badges (🇮🇩 Nasional / 🏖️ Cuti Bersama / 🎌 Manual). Delete button shown only for cuti_bersama + manual, hidden for national.
- Verified via UI: national non-deletable, cuti bersama deletable + persists across reload. All lint clean.
- Uses external public API (no key). NOT mocked.
