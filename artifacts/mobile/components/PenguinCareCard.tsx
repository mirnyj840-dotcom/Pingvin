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
        <Text
          style={{
            color: colors.subForeground,
            fontSize: fs(11),
            fontWeight: "700",
          }}
        >
          {label}
        </Text>
        <Text style={{ color: tint, fontSize: fs(11), fontWeight: "700" }}>
          {value}%
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        <View
          style={[styles.fill, { backgroundColor: tint, width: `${value}%` }]}
        />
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
  const mascotSize = Math.max(148, Math.min(190, width * 0.48));
  const progress = Math.min(dailyXp / Math.max(dailyGoal, 1), 1);
  const energy = Math.round(58 + progress * 42);
  const mood = Math.round(52 + progress * 48);
  const message =
    dailyXp >= dailyGoal
      ? "Он сияет — вы отлично позанимались!"
      : dailyXp > 0
        ? "После урока у него сразу прибавилось сил."
        : "Решим одну задачку и поднимем ему настроение?";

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
        colors={["#EAF3FF", "#DCEBFF", "#F7FAFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroStage}
      >
        <View style={styles.stageGlow} />
        <View style={styles.heroTopRow}>
          <View style={styles.teamTag}>
            <Feather name="heart" size={12} color="#3978E8" />
            <Text
              style={{
                color: "#3978E8",
                fontSize: fs(10),
                fontWeight: "800",
                letterSpacing: 0.55,
              }}
            >
              ТВОЙ ПИНГВИН
            </Text>
          </View>
          <View style={styles.statusPill}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: dailyXp > 0 ? colors.green : "#3978E8" },
              ]}
            />
            <Text
              style={{
                color: colors.foreground,
                fontSize: fs(10),
                fontWeight: "700",
              }}
            >
              {dailyXp >= dailyGoal
                ? "День удался"
                : dailyXp > 0
                  ? "Уже занимались"
                  : "Готов к уроку"}
            </Text>
          </View>
        </View>
        <View style={styles.intro}>
          <Text
            style={{
              color: colors.foreground,
              fontSize: fs(21),
              fontWeight: "800",
              fontFamily: "Inter_700Bold",
            }}
          >
            Привет, {studentName}!
          </Text>
          <Text
            style={{
              color: colors.subForeground,
              fontSize: fs(12),
              lineHeight: fs(12) * 1.45,
              marginTop: 4,
            }}
          >
            {message}
          </Text>
        </View>
        <View style={styles.mascotStage}>
          <View style={styles.floorShadow} />
          <Mascot type="penguin" size={mascotSize} />
        </View>
      </LinearGradient>

      <View style={styles.meters}>
        <CareMeter
          label="Бодрость"
          value={energy}
          tint={colors.primary}
          colors={colors}
          fs={fs}
        />
        <CareMeter
          label="Настроение"
          value={mood}
          tint={colors.amber}
          colors={colors}
          fs={fs}
        />
      </View>

      <View style={[styles.reassurance, { backgroundColor: "#F3F7FD" }]}>
        <Feather name="heart" size={14} color={colors.red} />
        <Text
          style={{
            flex: 1,
            color: colors.mutedForeground,
            fontSize: fs(11),
            lineHeight: fs(11) * 1.4,
          }}
        >
          Он всегда рядом — можно возвращаться к занятиям в своём темпе.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderWidth: 1,
    gap: 12,
    shadowOpacity: 0.045,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 3,
  },
  heroStage: {
    height: 300,
    borderRadius: 22,
    alignItems: "center",
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  stageGlow: {
    position: "absolute",
    left: "50%",
    bottom: -76,
    marginLeft: -132,
    width: 264,
    height: 190,
    borderRadius: 132,
    backgroundColor: "rgba(255,255,255,0.52)",
  },
  heroTopRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },
  teamTag: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.72)",
  },
  mascotStage: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 1,
    height: 198,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 1,
  },
  floorShadow: {
    position: "absolute",
    bottom: 7,
    width: 136,
    height: 15,
    borderRadius: 20,
    backgroundColor: "rgba(51,105,185,0.14)",
  },
  intro: {
    alignItems: "center",
    paddingHorizontal: 4,
    marginTop: 14,
    zIndex: 2,
  },
  statusPill: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 18,
    paddingHorizontal: 9,
    backgroundColor: "rgba(255,255,255,0.82)",
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  meters: { flexDirection: "row", gap: 10, paddingTop: 2 },
  meter: {
    flex: 1,
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: "#F5F8FC",
    borderWidth: 1,
    borderColor: "#E7EDF5",
  },
  meterHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  track: { height: 8, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  reassurance: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
  },
});
