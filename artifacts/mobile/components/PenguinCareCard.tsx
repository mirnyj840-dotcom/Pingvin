import React from "react";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import type { ThemeColors } from "@/constants/themes";
import Mascot from "@/components/Mascot";

interface PenguinCareCardProps {
  colors: ThemeColors;
  fs: (size: number) => number;
  dailyXp: number;
  dailyGoal: number;
  studentName: string;
}

function CareMeter({
  label,
  value,
  tint,
  colors,
  fs,
}: {
  label: string;
  value: number;
  tint: string;
  colors: ThemeColors;
  fs: (size: number) => number;
}) {
  return (
    <View style={styles.meter}>
      <View style={styles.meterHeading}>
        <Text style={{ color: colors.subForeground, fontSize: fs(11), fontWeight: "600" }}>
          {label}
        </Text>
        <Text style={{ color: tint, fontSize: fs(11), fontWeight: "700" }}>
          {value}%
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        <View style={[styles.fill, { backgroundColor: tint, width: `${value}%` }]} />
      </View>
    </View>
  );
}

export default function PenguinCareCard({
  colors,
  fs,
  dailyXp,
  dailyGoal,
  studentName,
}: PenguinCareCardProps) {
  const { width } = useWindowDimensions();
  const mascotSize = Math.max(92, Math.min(132, width * 0.32));
  const progress = Math.min(dailyXp / Math.max(dailyGoal, 1), 1);
  const energy = Math.round(58 + progress * 42);
  const mood = Math.round(52 + progress * 48);
  const message = dailyXp >= dailyGoal
    ? "Он сияет — вы отлично позанимались!"
    : dailyXp > 0
      ? "Пингвин согрелся после урока."
      : "Пингвин готов к небольшой задачке.";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          shadowColor: "#173546",
        },
      ]}
    >
      <LinearGradient
        colors={[colors.primary + "18", colors.secondary, "#F8FBFA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroStage}
      >
        <View style={styles.stageGlow} />
        <View style={[styles.mascotStage, { width: mascotSize + 12 }]}>
          <Mascot type="penguin" size={mascotSize} />
        </View>
        <View style={styles.intro}>
          <Text style={{ color: colors.primary, fontSize: fs(10), fontWeight: "800", letterSpacing: 0.7 }}>
            ВАША КОМАНДА
          </Text>
          <Text style={{ color: colors.foreground, fontSize: fs(17), fontWeight: "800", fontFamily: "Inter_700Bold", marginTop: 6 }}>
            Привет, {studentName}!
          </Text>
          <Text style={{ color: colors.subForeground, fontSize: fs(12), lineHeight: fs(12) * 1.45, marginTop: 5 }}>
            {message}
          </Text>
          <View style={[styles.statusPill, { backgroundColor: colors.card }]}>
            <View style={[styles.statusDot, { backgroundColor: dailyXp > 0 ? colors.green : colors.primary }]} />
            <Text style={{ color: colors.foreground, fontSize: fs(11), fontWeight: "700" }}>
              {dailyXp >= dailyGoal ? "День удался" : dailyXp > 0 ? "Уже позанимались" : "Готов к уроку"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.meters}>
        <CareMeter label="Бодрость" value={energy} tint={colors.primary} colors={colors} fs={fs} />
        <CareMeter label="Настроение" value={mood} tint={colors.amber} colors={colors} fs={fs} />
      </View>

      <View style={styles.reassurance}>
        <Feather name="heart" size={14} color={colors.red} />
        <Text style={{ flex: 1, color: colors.mutedForeground, fontSize: fs(11), lineHeight: fs(11) * 1.4 }}>
          Он всегда рядом — можно возвращаться к занятиям в своём темпе.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderWidth: 1,
    gap: 14,
    shadowOpacity: 0.045,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 3,
  },
  heroStage: {
    minHeight: 178,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    paddingRight: 14,
    paddingVertical: 8,
  },
  stageGlow: {
    position: "absolute",
    right: -28,
    top: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  mascotStage: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  intro: { flex: 1, gap: 2, paddingVertical: 12, zIndex: 1 },
  statusPill: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 7, marginTop: 12 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  meters: { flexDirection: "row", gap: 18, paddingTop: 2 },
  meter: { flex: 1, gap: 7 },
  meterHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  track: { height: 8, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  reassurance: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingTop: 2,
  },
});
