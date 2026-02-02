import React from "react";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { store } from "./store";
import MonthChecker from "./components/MonthChecker";
import AppNavigator from "./navigation/AppNavigator";
import ErrorBoundary from "./components/ErrorBoundary";

/**
 * Root App Component
 *
 * STRUCTURE:
 * - Provider wraps everything (gives Redux access to all children)
 * - MonthChecker runs on mount (detects month changes)
 * - AppNavigator provides bottom tab navigation
 *
 * WHY THIS ORDER:
 * 1. Provider MUST be outermost (provides store to children)
 * 2. MonthChecker runs first (ensures data integrity)
 * 3. AppNavigator handles screen navigation
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        {/* Auto-check if month changed on app startup */}
        <MonthChecker />

        {/* Navigation with bottom tabs */}
        <ErrorBoundary>
          <AppNavigator />
        </ErrorBoundary>
      </Provider>
    </SafeAreaProvider>
  );
}
