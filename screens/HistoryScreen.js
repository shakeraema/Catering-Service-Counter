import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { clearHistory, editHistoryBill } from "../slices/mealSlice";

/**
 * HistoryScreen Component
 *
 * PURPOSE:
 * - Display all finalized months
 * - Show items served + total bill for each month
 * - Sorted newest first
 * - Empty state when no history
 *
 * REDUX CONNECTION:
 * - Reads history array from meal slice
 * - Read-only (no actions dispatched here)
 */
export default function HistoryScreen() {
  // ========== REDUX STATE ==========
  const history = useSelector((state) => state.meal.history);
  const dispatch = useDispatch();

  const [editingId, setEditingId] = useState(null);
  const [billInput, setBillInput] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setBillInput(String(item.totalBill));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setBillInput("");
  };

  const handleSaveEdit = (item) => {
    dispatch(editHistoryBill({ id: item.id, totalBill: billInput }));
    setEditingId(null);
    setBillInput("");
  };

  const handleClearHistory = () => {
    if (history.length === 0) {
      return;
    }

    Alert.alert(
      "Clear History",
      "This will remove all finalized months. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => dispatch(clearHistory()),
        },
      ],
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  };

  // ========== RENDER MONTH CARD ==========
  const renderMonthCard = ({ item }) => (
    <View style={styles.monthCard}>
      {/* Month Name */}
      <View style={styles.cardHeader}>
        <Text style={styles.monthName}>{item.monthDisplay}</Text>
        <View style={styles.cardHeaderActions}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Finalized</Text>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleStartEdit(item)}
          >
            <Text style={styles.editButtonText}>Edit Bill</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsContainer}>
        {/* Items Served */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Items Served</Text>
          <Text style={styles.statValue}>{item.itemsServed}</Text>
        </View>

        {/* Divider */}
        <View style={styles.verticalDivider} />

        {/* Total Bill */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Bill</Text>
          {editingId === item.id ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.billInput}
                value={billInput}
                onChangeText={setBillInput}
                keyboardType="numeric"
                placeholder="Enter bill"
                placeholderTextColor="#adb5bd"
              />
              <Text style={styles.billCurrency}>BDT</Text>
            </View>
          ) : (
            <View style={styles.billRow}>
              <Text style={styles.billValue}>{item.totalBill}</Text>
              <Text style={styles.billCurrency}>BDT</Text>
            </View>
          )}
        </View>
      </View>

      {editingId === item.id && (
        <View style={styles.editActions}>
          <TouchableOpacity
            style={[styles.editActionButton, styles.cancelButton]}
            onPress={handleCancelEdit}
          >
            <Text style={styles.editActionText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.editActionButton, styles.saveButton]}
            onPress={() => handleSaveEdit(item)}
          >
            <Text style={styles.editActionText}>Save</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Footer - Finalized date */}
      <Text style={styles.finalizedDate}>
        Finalized on {formatDate(item.finalizedAt)}
      </Text>
    </View>
  );

  // ========== EMPTY STATE ==========
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>No History Yet</Text>
      <Text style={styles.emptyDescription}>
        Finalized months will appear here.{"\n"}
        Start by adding meals in the Counter tab!
      </Text>
    </View>
  );

  // ========== MAIN RENDER ==========
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>History</Text>
            <Text style={styles.headerSubtitle}>
              {history.length} {history.length === 1 ? "month" : "months"}{" "}
              recorded
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.clearButton,
              history.length === 0 && styles.clearButtonDisabled,
            ]}
            onPress={handleClearHistory}
            disabled={history.length === 0}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Text style={styles.reloadButtonText}>Reload</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* History List */}
      <FlatList
        data={history}
        renderItem={renderMonthCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          history.length === 0 && styles.listContentEmpty,
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

// ========== HELPER FUNCTIONS ==========

/**
 * Format ISO date to readable string
 * Example: "2026-01-31T23:59:59.000Z" → "Jan 31, 2026"
 */
function formatDate(isoString) {
  const date = new Date(isoString);
  const options = { month: "short", day: "numeric", year: "numeric" };
  return date.toLocaleDateString("en-US", options);
}

// ========== STYLES ==========
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },

  // ========== HEADER ==========
  header: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#002064",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#0891b2",
    fontWeight: "600",
  },
  clearButton: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  clearButtonDisabled: {
    opacity: 0.4,
  },
  clearButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
  reloadButton: {
    backgroundColor: "#dbeafe",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#3b82f6",
  },
  reloadButtonText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
  },

  // ========== LIST ==========
  listContent: {
    padding: 20,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  separator: {
    height: 16,
  },

  // ========== MONTH CARD ==========
  monthCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 22,
    shadowColor: "#002064",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#e0f2fe",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cardHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  monthName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#002064",
  },
  badge: {
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editButton: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  editButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#d97706",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // ========== STATS ==========
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 13,
    color: "#6c757d",
    marginBottom: 6,
    fontWeight: "500",
  },
  statValue: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0891b2",
  },
  verticalDivider: {
    width: 1,
    height: 50,
    backgroundColor: "#e9ecef",
    marginHorizontal: 16,
  },
  billRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  billInput: {
    minWidth: 90,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#e9ecef",
    borderRadius: 8,
    fontSize: 16,
    color: "#1a1a1a",
    textAlign: "center",
  },
  billValue: {
    fontSize: 34,
    fontWeight: "800",
    color: "#059669",
  },
  billCurrency: {
    fontSize: 14,
    fontWeight: "700",
    color: "#059669",
    marginLeft: 4,
  },

  // ========== FOOTER ==========
  finalizedDate: {
    fontSize: 12,
    color: "#adb5bd",
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 8,
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 12,
  },
  editActionButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cancelButton: {
    backgroundColor: "#6366f1",
  },
  saveButton: {
    backgroundColor: "#10b981",
  },
  editActionText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },

  // ========== EMPTY STATE ==========
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 15,
    color: "#6c757d",
    textAlign: "center",
    lineHeight: 22,
  },
});
