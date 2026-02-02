# Monthly Logic Handling - Complete Guide

## 🎯 Overview

This document explains how the meal counter handles month transitions, edge cases, and data integrity.

---

## 🔄 The Three Month-Check Points

### 1. **On App Startup** (Critical!)

**Location:** App.js with MonthChecker component  
**When:** Every time app opens  
**Action:** `dispatch(checkAndUpdateMonth())`

```javascript
import MonthChecker from "./components/MonthChecker";

function App() {
  return (
    <Provider store={store}>
      <MonthChecker /> {/* Runs on mount */}
      <NavigationContainer>{/* ... */}</NavigationContainer>
    </Provider>
  );
}
```

**Why Critical:**

- User might not open app for weeks
- Prevents data loss when crossing month boundaries
- Automatically saves old month to history

---

### 2. **On Every Increment** (Automatic)

**Location:** Inside `incrementMeal()` reducer  
**When:** User clicks + button  
**Action:** Compares current date with stored month

```javascript
incrementMeal: (state) => {
  const currentMonthISO = getCurrentMonthISO();

  // Auto-detect month change
  if (state.currentMonth !== currentMonthISO) {
    finalizeCurrentMonth(state); // Save old month
    // Reset to new month
  }

  state.itemsServedThisMonth += 1;
};
```

**Why Automatic:**

- Catches month change at midnight
- No manual work needed
- Always up-to-date

---

### 3. **Manual Finalization** (Optional)

**Location:** User-triggered button  
**When:** User wants to close month early  
**Action:** `dispatch(finalizeAndReset())`

```javascript
<Button
  title="Finalize Month & Reset"
  onPress={() => dispatch(finalizeAndReset())}
/>
```

**Use Cases:**

- Mid-month billing
- Multiple customers per month
- Manual settlements

---

## 📊 Data Flow Diagrams

### Flow 1: Normal Month Transition

```
┌─────────────────────────────────────────────────────────────┐
│ January 30, 2026                                            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Redux State:                                            │ │
│ │ - currentMonth: "2026-01"                               │ │
│ │ - itemsServedThisMonth: 45                              │ │
│ │ - totalBillThisMonth: 3150                              │ │
│ │ - history: []                                           │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ User doesn't open app
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ February 5, 2026 - User Opens App                          │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ MonthChecker runs:                                      │ │
│ │ 1. getCurrentMonthISO() → "2026-02"                     │ │
│ │ 2. state.currentMonth = "2026-01" (mismatch!)           │ │
│ │ 3. finalizeCurrentMonth() runs                          │ │
│ │    - Creates January history record                     │ │
│ │    - Adds to history array                              │ │
│ │ 4. Reset to February                                    │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ After Month Check Complete                                 │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Redux State:                                            │ │
│ │ - currentMonth: "2026-02"                               │ │
│ │ - itemsServedThisMonth: 0                               │ │
│ │ - totalBillThisMonth: 0                                 │ │
│ │ - history: [                                            │ │
│ │     {                                                   │ │
│ │       id: "2026-01",                                    │ │
│ │       monthDisplay: "January 2026",                     │ │
│ │       itemsServed: 45,                                  │ │
│ │       totalBill: 3150                                   │ │
│ │     }                                                   │ │
│ │   ]                                                     │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

### Flow 2: Increment at Month Boundary

```
TIME: January 31, 11:59 PM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User clicks + button
  └─> incrementMeal() runs
      └─> getCurrentMonthISO() = "2026-01"
      └─> state.currentMonth = "2026-01" ✓ Match
      └─> itemsServedThisMonth = 45 → 46
      └─> totalBillThisMonth = 3150 → 3220

TIME: February 1, 12:00 AM (30 seconds later)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User clicks + button again
  └─> incrementMeal() runs
      └─> getCurrentMonthISO() = "2026-02"
      └─> state.currentMonth = "2026-01" ✗ Mismatch!

      ┌────────────────────────────────────┐
      │ AUTO-FINALIZATION TRIGGERED        │
      ├────────────────────────────────────┤
      │ 1. Save January (46 items, 3220)   │
      │ 2. Add to history                  │
      │ 3. Reset to February               │
      │ 4. itemsServedThisMonth = 0        │
      └────────────────────────────────────┘

      └─> NOW increment for February
          └─> itemsServedThisMonth = 1
          └─> totalBillThisMonth = 70

RESULT: Zero data loss, automatic transition
```

---

## 🛡️ Edge Case Handling

### Edge Case 1: Empty Months

**Scenario:** User doesn't use app in February

```
January 30: 45 items served
February: App not opened (no data)
March 5: User opens app

Result:
- January saved to history ✓
- February NOT in history (correct!)
- March starts at 0 ✓

Why correct?
- Only save months with actual data
- Empty months are meaningless
- Keeps history clean
```

---

### Edge Case 2: Multiple Finalizations

**Scenario:** User manually finalizes mid-month, then month changes

```
February 10: User finalizes manually
  └─> February (20 items) saved to history

February 28: User increments again
  └─> itemsServedThisMonth = 10 (counted after finalization)

March 1: Month changes automatically
  └─> February (10 items) saved AGAIN?

SOLUTION: Duplicate Prevention
```

```javascript
finalizeCurrentMonth: (state) => {
  // Check if already exists
  const alreadyExists = state.history.some(
    (record) => record.id === state.currentMonth,
  );

  if (alreadyExists) {
    return; // Don't add duplicate
  }

  // Add to history...
};
```

**Result:**

- First February record (20 items) saved
- Second February data (10 items) is LOST
- This is expected behavior with manual finalization

**Alternative Approach:**

- Use unique IDs with timestamps: `"2026-02-01"`, `"2026-02-15"`
- Allow multiple entries per month
- More complex but more flexible

---

### Edge Case 3: System Time Changes

**Scenario:** User changes device time backward

```
Real time: February 5, 2026
User changes time to: January 20, 2026

What happens:
└─> getCurrentMonthISO() = "2026-01"
└─> If user increments, counts for January

Risk:
- Data integrity issues
- Wrong month assignments

Solution:
- Accept this limitation
- Most users don't change system time
- Alternative: Use server time (requires backend)
```

---

### Edge Case 4: Year Boundary

**Scenario:** December → January transition

```
December 31, 2025, 11:59 PM
  └─> currentMonth = "2025-12"
  └─> itemsServedThisMonth = 50

January 1, 2026, 12:01 AM
  └─> getCurrentMonthISO() = "2026-01"
  └─> Mismatch detected
  └─> December 2025 saved to history ✓
  └─> January 2026 starts fresh ✓

Result: Works perfectly, no special handling needed
```

---

## 🧪 Testing Checklist

### Test 1: Normal Month Transition

```
1. Set device date to January 30
2. Add 20 items
3. Change device date to February 1
4. Reopen app
5. Check history has January (20 items)
6. Current month shows February (0 items)
```

### Test 2: Increment at Midnight

```
1. Set device time to 11:59:50 PM (end of month)
2. Add item
3. Wait 15 seconds (crosses midnight)
4. Add item again
5. Check history has previous month
6. Current month shows new month
```

### Test 3: Skip Multiple Months

```
1. Set date to January 15
2. Add 30 items
3. Change date to April 10
4. Reopen app
5. Check January in history (30 items)
6. Current month shows April (0 items)
7. Feb & Mar not in history (correct!)
```

### Test 4: Manual Finalization

```
1. Add 15 items
2. Click "Finalize Month"
3. Check history has current month (15 items)
4. Current counter reset to 0
5. Month stays same
6. Add 5 more items
7. Should count as 5 (not 20)
```

---

## 📝 Best Practices

### ✅ DO:

- Call `checkAndUpdateMonth()` on app startup
- Let `incrementMeal()` handle month detection automatically
- Store history in Redux (single source of truth)
- Use ISO format for month comparison
- Show month name in UI (human-readable)

### ❌ DON'T:

- Manually calculate months in components
- Rely on user to "close" months
- Store month as number (use string "2026-02")
- Format dates in multiple places
- Skip the startup month check

---

## 🎯 Summary

**Three Protection Layers:**

1. **Startup check** (catches long absences)
2. **Increment check** (catches midnight transitions)
3. **Manual finalization** (user control)

**Key Principle:**

> Month detection should be AUTOMATIC, not manual.
> Users shouldn't think about month boundaries.

**Data Safety:**

> Old months are IMMUTABLE once finalized.
> New increments always go to current month.

---

## ✅ STEP 3 COMPLETE!

**What We Covered:**

- ✅ Month detection strategy (ISO format)
- ✅ Three check points (startup, increment, manual)
- ✅ Edge cases (empty months, duplicates, boundaries)
- ✅ Data flow diagrams
- ✅ Testing checklist
- ✅ Best practices

**Next:** STEP 4 - Counter Screen UI

Type "CONTINUE" to proceed.
