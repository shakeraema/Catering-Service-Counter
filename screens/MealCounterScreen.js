import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  RefreshControl,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import {
  incrementMeal,
  decrementMeal,
  resetMonth,
  finalizeAndReset,
  checkAndUpdateMonth,
} from "../slices/mealSlice";
import { useState } from "react";

export default function MealCounterScreen() {
  const { currentMonthDisplay, itemsServedThisMonth, totalBillThisMonth } =
    useSelector((state) => state.meal);

  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);

  const handleIncrement = () => {
    dispatch(incrementMeal());
  };

  const handleDecrement = () => {
    dispatch(decrementMeal());
  };

  const handleReset = () => {
    dispatch(resetMonth());
  };

  const handleFinalize = () => {
    dispatch(finalizeAndReset());
  };

  const handleRefresh = () => {
    setRefreshing(true);
    dispatch(checkAndUpdateMonth());
    setTimeout(() => setRefreshing(false), 400);
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Meal Service Counter</Text>
        <Text style={styles.headerSubtitle}>{currentMonthDisplay}</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          activeOpacity={0.7}
        >
          <Text style={styles.refreshButtonText}>Reload</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.counterCard}>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Items Served</Text>
          <Text style={styles.statValue}>{itemsServedThisMonth}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Bill</Text>
          <View style={styles.billContainer}>
            <Text style={styles.billAmount}>{totalBillThisMonth}</Text>
            <Text style={styles.billCurrency}>BDT</Text>
          </View>
        </View>

        <Text style={styles.priceInfo}>@ 70 BDT per meal</Text>
      </View>

      {/* ========== INCREMENT / DECREMENT BUTTONS ========== */}
      <View style={styles.mainButtonsContainer}>
        {/* Decrement Button */}
        <TouchableOpacity
          style={[styles.mainButton, styles.decrementButton]}
          onPress={handleDecrement}
          activeOpacity={0.7}
        >
          <Text style={styles.mainButtonIcon}>−</Text>
          <Text style={styles.mainButtonText}>Decrease</Text>
        </TouchableOpacity>

        {/* Increment Button */}
        <TouchableOpacity
          style={[styles.mainButton, styles.incrementButton]}
          onPress={handleIncrement}
          activeOpacity={0.7}
        >
          <Text style={styles.mainButtonIcon}>+</Text>
          <Text style={styles.mainButtonText}>Increase</Text>
        </TouchableOpacity>
      </View>

      {/* ========== SECONDARY ACTION BUTTONS ========== */}
      <View style={styles.secondaryButtonsContainer}>
        {/* Reset Button */}
        <TouchableOpacity
          style={[styles.secondaryButton, styles.resetButton]}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonIcon}>⟲</Text>
          <Text style={styles.secondaryButtonText}>Reset Month</Text>
        </TouchableOpacity>

        {/* Finalize Button */}
        <TouchableOpacity
          style={[styles.secondaryButton, styles.finalizeButton]}
          onPress={handleFinalize}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonIcon}>✓</Text>
          <Text style={styles.secondaryButtonText}>Finalize & Save</Text>
        </TouchableOpacity>
      </View>

      {/* ========== HELPER TEXT ========== */}
      <View style={styles.helpContainer}>
        <Text style={styles.helpText}>
          💡 Tip: Month automatically closes when date changes
        </Text>
      </View>
    </ScrollView>
  );
}

// ========== STYLES ==========
const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 40,
    paddingBottom: Platform.OS === "android" ? 10 : 100,
    justifyContent: "center",
    alignItems: "center",
  },

  // ========== HEADER ==========
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#002064",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0891b2",
  },
  refreshButton: {
    marginTop: 12,
    backgroundColor: "#dbeafe",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3b82f6",
  },
  refreshButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563eb",
  },

  // ========== COUNTER CARD ==========
  counterCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 28,
    marginBottom: 24,
    width: "100%",
    shadowColor: "#002064",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#e0f2fe",
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  statLabel: {
    fontSize: 16,
    color: "#6c757d",
    fontWeight: "500",
  },
  statValue: {
    fontSize: 52,
    fontWeight: "800",
    color: "#0891b2",
  },
  divider: {
    height: 1,
    backgroundColor: "#e9ecef",
    marginVertical: 8,
  },
  billContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  billAmount: {
    fontSize: 46,
    fontWeight: "800",
    color: "#059669",
  },
  billCurrency: {
    fontSize: 18,
    fontWeight: "700",
    color: "#059669",
    marginLeft: 8,
  },
  priceInfo: {
    fontSize: 13,
    color: "#adb5bd",
    textAlign: "center",
    marginTop: 12,
    fontStyle: "italic",
  },

  // ========== MAIN BUTTONS (Increment/Decrement) ==========
  mainButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
    width: "100%",
  },
  mainButton: {
    flex: 1,
    paddingVertical: 5,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  decrementButton: {
    backgroundColor: "#ef4444",
  },
  incrementButton: {
    backgroundColor: "#10b981",
  },
  mainButtonIcon: {
    fontSize: 32,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  mainButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },

  // ========== SECONDARY BUTTONS (Reset/Finalize) ==========
  secondaryButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
    width: "100%",
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  resetButton: {
    backgroundColor: "#6366f1",
  },
  finalizeButton: {
    backgroundColor: "#f59e0b",
  },
  secondaryButtonIcon: {
    fontSize: 20,
    color: "#ffffff",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },

  // ========== HELPER TEXT ==========
  helpContainer: {
    backgroundColor: "#ecfeff",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#0891b2",
    width: "100%",
  },
  helpText: {
    fontSize: 13,
    color: "#495057",
    lineHeight: 20,
  },
});
