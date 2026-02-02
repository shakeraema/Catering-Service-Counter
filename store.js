import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./slices/counterSlice";
import mealReducer from "./slices/mealSlice";

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    meal: mealReducer, // Add meal slice
  },
});
