import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/hooks/useTheme";

function ClassicTabLayout() {
  const { colors } = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === "web";
  const tabBarHeight = isWeb ? 67 : 64;
  const tabBarWidth = Math.min(width * 0.94, 520);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontSize: 9, fontWeight: "600", marginBottom: 6 },
        tabBarIconStyle: { marginTop: 7 },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderColor: colors.border,
          borderRadius: 22,
          elevation: 12,
          shadowColor: "#12274C",
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          height: tabBarHeight,
          paddingBottom: 0,
          width: tabBarWidth,
          left: Math.max(0, (width - tabBarWidth) / 2),
          bottom: Math.max(safeAreaInsets.bottom, isWeb ? 12 : 8),
          overflow: "hidden",
        },
        tabBarBackground: () => <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.card }]} />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Главная",
          tabBarIcon: ({ color }) => <Feather name="home" size={19} color={color} />,
        }}
      />
      <Tabs.Screen
        name="path"
        options={{
          title: "Путь",
          tabBarIcon: ({ color }) => <Feather name="map" size={19} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Профиль",
          tabBarIcon: ({ color }) => <Feather name="user" size={19} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Настройки",
          tabBarIcon: ({ color }) => <Feather name="settings" size={19} color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return <ClassicTabLayout />;
}

