#!/bin/bash
# End-to-end verification of all 5 roles' key functions against the live MediFlow backend
set -uo pipefail

BASE="http://localhost:5000/api/v1"
PASS="MediflowDemo2026!"
TS=$(date +%s)

ok() { echo "  OK: $*"; }
note() { echo "  NOTE: $*"; }

pass=0; failc=0

login_and_get_cookie() {
  local role="$1" email="$2"
  local headers body success cookie
  headers=$(curl -s -D - -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$PASS\"}" 2>/dev/null || true)
  body=$(echo "$headers" | tail -n 1)
  success=$(echo "$body" | grep -o '"success":true' || true)
  if [ -z "$success" ]; then
    echo "  LOGIN FAILED for $role ($email): $body"
    return 1
  fi
  cookie=$(echo "$headers" | grep -i '^set-cookie:' | head -1 | sed 's/^set-cookie: //i' | sed 's/; .*//')
  echo "$cookie"
}

api_call() {
  local method="$1" path="$2" cookie="$3" body="${4:-}"
  if [ -n "$body" ]; then
    curl -s -X "$method" "$BASE$path" \
      -H "Cookie: $cookie" \
      -H "Content-Type: application/json" \
      -d "$body" 2>/dev/null || echo "{}"
  else
    curl -s -X "$method" "$BASE$path" \
      -H "Cookie: $cookie" 2>/dev/null || echo "{}"
  fi
}

success_flag() {
  # $1 = response body; prints true or false
  echo "$1" | grep -q '"success":true' && echo "true" || echo "false"
}

echo "============================================"
echo "  MEDIFLOW END-TO-END ROLE VERIFICATION"
echo "  $(date)"
echo "============================================"

# ----- ADMIN -----
echo ""
echo "### ADMIN (admin@mediflow.ai)"
ADMIN_COOKIE=$(login_and_get_cookie Admin admin@mediflow.ai) && ok "Admin login"

check_get() {
  local label="$1" path="$2"
  local r flag
  r=$(api_call GET "$path" "$ADMIN_COOKIE")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_post() {
  local label="$1" path="$2" body="$3"
  local r flag
  r=$(api_call POST "$path" "$ADMIN_COOKIE" "$body")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_get "Admin dashboard stats" "/dashboard/stats"
check_get "Admin list users" "/users"
check_get "Admin list patients" "/patients"
check_get "Admin list doctors" "/doctors"
check_get "Admin list departments" "/departments"
check_get "Admin list appointments" "/appointments"
check_get "Admin list payments" "/payments"
check_post "Admin create department" "/departments" "{\"name\":\"Emergency-$TS\",\"description\":\"Emergency care\",\"status\":\"active\",\"doctorCount\":0}"

# ----- DOCTOR -----
echo ""
echo "### DOCTOR (doctor@mediflow.ai)"
DOC_COOKIE=$(login_and_get_cookie Doctor doctor@mediflow.ai) && ok "Doctor login"

check_get_d() {
  local label="$1" path="$2"
  local r flag
  r=$(api_call GET "$path" "$DOC_COOKIE")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_get_d "Doctor list appointments" "/appointments"
check_get_d "Doctor list prescriptions" "/prescriptions"
check_get_d "Doctor list medical records" "/medical-records"
check_get_d "Doctor list lab reports" "/lab-reports"
check_get_d "Doctor list patients" "/patients"

# ----- PATIENT -----
echo ""
echo "### PATIENT (patient@mediflow.ai)"
PAT_COOKIE=$(login_and_get_cookie Patient patient@mediflow.ai) && ok "Patient login"

check_get_p() {
  local label="$1" path="$2"
  local r flag
  r=$(api_call GET "$path" "$PAT_COOKIE")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_get_p "Patient list appointments" "/appointments"
check_get_p "Patient list prescriptions" "/prescriptions"
check_get_p "Patient list medical records" "/medical-records"
check_get_p "Patient list lab reports" "/lab-reports"

# Patient create appointment: fetch a real doctorId from the doctor list first
PAT_DOCTOR_ID=$(curl -s http://localhost:5000/api/v1/doctors -H "Cookie: $PAT_COOKIE" \
  | grep -o '"_id":"[^"]*"' | head -1 | sed 's/"_id":"//;s/"//')
if [ -n "$PAT_DOCTOR_ID" ]; then
  r=$(api_call POST "/appointments" "$PAT_COOKIE" "{\"doctorId\":\"$PAT_DOCTOR_ID\",\"appointmentDate\":\"2027-01-10\",\"startTime\":\"09:00\",\"reason\":\"checkup\"}")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "Patient create appointment"; pass=$((pass+1));
  else echo "  FAIL: Patient create appointment -> $r"; failc=$((failc+1)); fi
else
  echo "  NOTE: Patient create appointment skipped (no doctor found)"; failc=$((failc+1))
fi

# ----- RECEPTIONIST -----
echo ""
echo "### RECEPTIONIST (receptionist@mediflow.ai)"
REC_COOKIE=$(login_and_get_cookie Receptionist receptionist@mediflow.ai) && ok "Receptionist login"

check_get_r() {
  local label="$1" path="$2"
  local r flag
  r=$(api_call GET "$path" "$REC_COOKIE")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_get_r "Receptionist list appointments" "/appointments"
check_get_r "Receptionist list patients" "/patients"
check_get_r "Receptionist list payments" "/payments"

# Receptionist create payment: use a real patientId from the patients list
REC_PATIENT_ID=$(curl -s http://localhost:5000/api/v1/patients -H "Cookie: $REC_COOKIE" \
  | grep -o '"_id":"[^"]*"' | head -1 | sed 's/"_id":"//;s/"//')
if [ -n "$REC_PATIENT_ID" ]; then
  r=$(api_call POST "/payments" "$REC_COOKIE" "{\"patientId\":\"$REC_PATIENT_ID\",\"amount\":500,\"type\":\"consultation\",\"status\":\"pending\",\"transactionId\":\"TXN-TEST-$TS\"}")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "Receptionist create payment"; pass=$((pass+1));
  else echo "  FAIL: Receptionist create payment -> $r"; failc=$((failc+1)); fi
else
  echo "  NOTE: Receptionist create payment skipped (no patient found)"; failc=$((failc+1))
fi

# ----- STAFF -----
echo ""
echo "### STAFF (staff@mediflow.ai)"
STF_COOKIE=$(login_and_get_cookie Staff staff@mediflow.ai) && ok "Staff login"

check_get_s() {
  local label="$1" path="$2"
  local r flag
  r=$(api_call GET "$path" "$STF_COOKIE")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_post_s() {
  local label="$1" path="$2" body="$3"
  local r flag
  r=$(api_call POST "$path" "$STF_COOKIE" "$body")
  flag=$(success_flag "$r")
  if [ "$flag" = "true" ]; then ok "$label"; pass=$((pass+1));
  else echo "  FAIL: $label -> $r"; failc=$((failc+1)); fi
}

check_get_s "Staff list users" "/users"
check_get_s "Staff list departments" "/departments"
check_get_s "Staff list payments" "/payments"
check_post_s "Staff create department" "/departments" "{\"name\":\"Oncology-$TS\",\"description\":\"Cancer care\",\"status\":\"active\",\"doctorCount\":0}"

echo ""
echo "============================================"
echo "  RESULTS: $pass passed, $failc failed"
echo "============================================"
[ "$failc" -eq 0 ]
