import React from "react";
import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { ThemeColors } from "@/constants/themes";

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
  icon,
  colors,
  fs,
}: {
  label: string;
  value: number;
  tint: string;
  icon: keyof typeof Feather.glyphMap;
  colors: ThemeColors;
  fs: (size: number) => number;
}) {
  return (
    <View style={styles.meterCard}>
      <View style={styles.meterTop}>
        <View style={[styles.meterIcon, { backgroundColor: tint + "18" }]}>
          <Feather name={icon} size={14} color={tint} />
        </View>
        <Text
          style={{
            flex: 1,
            color: colors.subForeground,
            fontSize: fs(11),
            fontWeight: "600",
          }}
        >
          {label}
        </Text>
        <Text style={{ color: tint, fontSize: fs(12), fontWeight: "800" }}>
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
  const progress = Math.min(dailyXp / Math.max(dailyGoal, 1), 1);
  const energy = Math.round(58 + progress * 42);
  const mood = Math.round(52 + progress * 48);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={styles.heading}>
        <View style={[styles.headingIcon, { backgroundColor: colors.secondary }]}>
          <Feather name="heart" size={17} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.foreground,
              fontSize: fs(15),
              fontWeight: "800",
              fontFamily: "Inter_700Bold",
            }}
          >
            Состояние пингвина
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontSize: fs(11),
              marginTop: 2,
            }}
          >
            {dailyXp > 0
              ? "После урока у него прибавилось сил."
              : `${studentName}, загляни к нему после задания.`}
          </Text>
        </View>
        <View style={[styles.liveBadge, { backgroundColor: colors.green + "16" }]}>
          <View style={[styles.liveDot, { backgroundColor: colors.green }]} />
          <Text style={{ color: colors.green, fontSize: fs(10), fontWeight: "700" }}>
            рядом
          </Text>
        </View>
      </View>

      <View style={styles.meters}>
        <CareMeter
          label="Силы"
          value={energy}
          tint={colors.primary}
          icon="zap"
          colors={colors}
          fs={fs}
        />
        <CareMeter
          label="Настроение"
          value={mood}
          tint={colors.amber}
          icon="smile"
          colors={colors}
          fs={fs}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    gap: 14,
    shadowColor: "#12274C",
    shadowOpacity: 0.035,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  heading: { flexDirection: "row", alignItems: "center", gap: 10 },
  headingIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  meters: { flexDirection: "row", gap: 9 },
  meterCard: {
    flex: 1,
    gap: 9,
    backgroundColor: "#F5F8FE",
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 11,
  },
  meterTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  meterIcon: {
    width: 25,
    height: 25,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  track: { height: 7, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
});

