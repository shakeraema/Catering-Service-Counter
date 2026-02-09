import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { store } from "./store";
import MonthChecker from "./components/MonthChecker";
import AppNavigator from "./navigation/AppNavigator";
import ErrorBoundary from "./components/ErrorBoundary";


export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <MonthChecker />
        <ErrorBoundary>
          <AppNavigator />
        </ErrorBoundary>
      </Provider>
    </SafeAreaProvider>
  );
}
