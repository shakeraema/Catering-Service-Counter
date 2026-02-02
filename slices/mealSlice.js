import { createSlice } from "@reduxjs/toolkit";

const PRICE_PER_MEAL = 70;

function getCurrentMonthISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getMonthDisplay(isoMonth) {
  const [year, month] = isoMonth.split("-");
  const date = new Date(year, parseInt(month) - 1);
  const monthName = date.toLocaleString("en-US", { month: "long" });
  return `${monthName} ${year}`;
}

function calculateBill(itemsCount) {
  return itemsCount * PRICE_PER_MEAL;
}

const initialState = {
  currentMonth: getCurrentMonthISO(),
  currentMonthDisplay: getMonthDisplay(getCurrentMonthISO()),
  itemsServedThisMonth: 0,
  totalBillThisMonth: 0,

  history: [],
};

const mealSlice = createSlice({
  name: "meal",
  initialState,
  reducers: {
    incrementMeal: (state) => {
      const currentMonthISO = getCurrentMonthISO();

      if (state.currentMonth !== currentMonthISO) {
        mealSlice.caseReducers.finalizeCurrentMonth(state);

        state.currentMonth = currentMonthISO;
        state.currentMonthDisplay = getMonthDisplay(currentMonthISO);
        state.itemsServedThisMonth = 0;
        state.totalBillThisMonth = 0;
      }

      state.itemsServedThisMonth += 1;

      state.totalBillThisMonth = calculateBill(state.itemsServedThisMonth);
    },

    decrementMeal: (state) => {
      if (state.itemsServedThisMonth > 0) {
        state.itemsServedThisMonth -= 1;

        state.totalBillThisMonth = calculateBill(state.itemsServedThisMonth);
      }
    },

    resetMonth: (state) => {
      state.itemsServedThisMonth = 0;
      state.totalBillThisMonth = 0;
    },

    finalizeCurrentMonth: (state) => {
      if (state.itemsServedThisMonth === 0) {
        return;
      }

      const alreadyExists = state.history.some(
        (record) => record.id === state.currentMonth,
      );

      if (alreadyExists) {
        return;
      }

      const historyRecord = {
        id: state.currentMonth,
        monthDisplay: state.currentMonthDisplay,
        itemsServed: state.itemsServedThisMonth,
        totalBill: state.totalBillThisMonth,
        finalizedAt: new Date().toISOString(),
      };

      state.history.unshift(historyRecord);
    },

    finalizeAndReset: (state) => {
      mealSlice.caseReducers.finalizeCurrentMonth(state);

      state.itemsServedThisMonth = 0;
      state.totalBillThisMonth = 0;
    },

    checkAndUpdateMonth: (state) => {
      const currentMonthISO = getCurrentMonthISO();

      if (state.currentMonth !== currentMonthISO) {
        mealSlice.caseReducers.finalizeCurrentMonth(state);

        state.currentMonth = currentMonthISO;
        state.currentMonthDisplay = getMonthDisplay(currentMonthISO);
        state.itemsServedThisMonth = 0;
        state.totalBillThisMonth = 0;
      }
    },

    editHistoryBill: (state, action) => {
      const { id, totalBill } = action.payload || {};
      const record = state.history.find((item) => item.id === id);

      if (!record) {
        return;
      }

      const normalizedBill = Math.max(0, Number(totalBill) || 0);
      record.totalBill = normalizedBill;
    },

    clearHistory: (state) => {
      state.history = [];
    },
  },
});

export const {
  incrementMeal,
  decrementMeal,
  resetMonth,
  finalizeAndReset,
  checkAndUpdateMonth,
  editHistoryBill,
  clearHistory,
} = mealSlice.actions;

export default mealSlice.reducer;
