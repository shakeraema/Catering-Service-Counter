import React from "react";
import { Text } from "react-native";
import {
  useSafeAreaInsets,
  SafeAreaProvider,
} from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MealCounterScreen from "../screens/MealCounterScreen";
import HistoryScreen from "../screens/HistoryScreen";

const Tab = createBottomTabNavigator();

/**
 * AppNavigator Component
 *
 * PURPOSE:
 * - Provides bottom tab navigation
 * - Two tabs: Counter and History
 * - Clean, minimal tab bar
 *
 * TAB STRUCTURE:
 * 1. Counter - Main screen for meal counting
 * 2. History - View finalized months
 */
export default function AppNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          // ========== TAB BAR STYLING ==========
          tabBarActiveTintColor: "#0891b2", // Active tab color
          tabBarInactiveTintColor: "#94a3b8", // Inactive tab color
          tabBarStyle: {
            backgroundColor: "#ffffff",
            borderTopWidth: 1,
            borderTopColor: "#e9ecef",
            paddingBottom: insets.bottom + 8,
            paddingTop: 8,
            height: 60 + insets.bottom,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
          },
          // ========== HEADER STYLING ==========
          headerShown: false, // We use custom headers in each screen
        }}
      >
        {/* Counter Tab */}
        <Tab.Screen
          name="Counter"
          component={MealCounterScreen}
          options={{
            tabBarLabel: "Counter",
            tabBarIcon: ({ color, size }) => (
              <TabIcon icon="📊" color={color} />
            ),
          }}
        />

        {/* History Tab */}
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarLabel: "History",
            tabBarIcon: ({ color, size }) => (
              <TabIcon icon="📋" color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

/**
 * TabIcon Component
 * Simple emoji icon for tabs
 */
function TabIcon({ icon, color }) {
  return (
    <Text style={{ fontSize: 24, opacity: color === "#0891b2" ? 1 : 0.5 }}>
      {icon}
    </Text>
  );
}
