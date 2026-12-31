import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "@/contexts/AppContext";
import { useTheme } from "@/hooks/useTheme";
import Mascot from "@/components/Mascot";
import { achievements } from "@/data/achievements";
import { chapters } from "@/data/curriculum";
import { russianCount } from "@/utils/russianCount";

export default function ProfileScreen() {
  const { colors, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const { userStats } = useApp();
  const level = Math.floor(userStats.xp / 100) + 1;
  const levelXp = userStats.xp % 100;
  const accuracy = userStats.totalAnswers ? Math.round((userStats.correctAnswers / userStats.totalAnswers) * 100) : 0;
  const doneChapters = chapters.filter((chapter) => chapter.nodes.every((node) => userStats.completedNodeIds.includes(node.id))).length;
  const stats = { xp: userStats.xp, streak: userStats.streak, longestStreak: userStats.longestStreak, solvedTasks: userStats.solvedTasks, correctAnswers: userStats.correctAnswers, totalAnswers: userStats.totalAnswers, completedNodeIds: userStats.completedNodeIds };
  const unlocked = achievements.filter((item) => item.isUnlocked(stats));
  const next = achievements.find((item) => !item.isUnlocked(stats));

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + (Platform.OS === "web" ? 20 : 12), paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.pageHeading}><Text style={[styles.eyebrow, { color: colors.primary }]}>ТВОЯ ЛИЧНАЯ КАРТОЧКА</Text><Text style={[styles.title, { color: colors.foreground, fontSize: fs(25) }]}>Паспорт исследователя</Text></View>

        <LinearGradient colors={["#142A50", "#224B7B", "#3474AA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.passport}>
          <View style={styles.passportGlow} />
          <View style={styles.passportTop}><View style={styles.passportMark}><Feather name="compass" size={14} color="#BFE2FF" /><Text style={styles.passportMarkText}>ПОЛЯРНАЯ АКАДЕМИЯ</Text></View><View style={styles.levelPill}><Text style={styles.levelPillText}>УРОВЕНЬ {level}</Text></View></View>
          <View style={styles.passportMain}>
            <View style={styles.passportCopy}>
              <Text style={styles.name} numberOfLines={2}>{userStats.name}{userStats.surname ? ` ${userStats.surname}` : ""}</Text>
              <Text style={styles.passportSub}>{userStats.groupNumber ? `Группа ${userStats.groupNumber}` : "Участник экспедиции"}</Text>
              <View style={styles.levelTrack}><View style={[styles.levelFill, { width: `${levelXp}%` }]} /></View>
              <Text style={styles.levelHint}>{levelXp} / 100 XP до уровня {level + 1}</Text>
            </View>
            <View style={styles.mascotStamp}><Mascot size={106} mode="idle" animated /></View>
          </View>
          <View style={styles.passportBottom}><Text style={styles.passportBottomText}>МАТЕМАТИКА · ОГЭ</Text><View style={styles.serial}><View style={styles.serialLine} /><View style={styles.serialLine} /><View style={styles.serialLine} /><View style={styles.serialLine} /><View style={styles.serialLine} /></View><Text style={styles.passportBottomText}>№ {String(userStats.xp + 2471).padStart(6, "0")}</Text></View>
        </LinearGradient>

        <View style={styles.statsHeader}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>ТВОИ РЕЗУЛЬТАТЫ</Text><Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: fs(19) }]}>Что уже получается</Text></View><View style={[styles.seal, { backgroundColor: "#E6F4EF" }]}><Feather name="award" size={17} color="#2D9877" /></View></View>
        <View style={styles.statGrid}>
          <StatCard label="Опыт" value={`${userStats.xp}`} unit="XP" icon="star" tint="#E5A33B" colors={colors} />
          <StatCard label="Практика" value={`${userStats.solvedTasks}`} unit={russianCount(userStats.solvedTasks, "задание", "задания", "заданий").replace(/^\d+\s/, "")} icon="check-circle" tint="#2D9877" colors={colors} />
          <StatCard label="Точность" value={`${accuracy}`} unit="% верно" icon="target" tint="#477FDA" colors={colors} />
          <StatCard label="Маршрут" value={`${doneChapters}/${chapters.length}`} unit={russianCount(chapters.length, "глава", "главы", "глав").replace(/^\d+\s/, "")} icon="map" tint="#8D70D7" colors={colors} />
        </View>

        <View style={[styles.streakCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.streakIcon}><Feather name="zap" size={18} color="#E5785E" /></View>
          <View style={{ flex: 1 }}><Text style={[styles.cardTitle, { color: colors.foreground }]}>Ритм занятий</Text><Text style={[styles.cardSub, { color: colors.mutedForeground }]}>Самая длинная серия — {russianCount(userStats.longestStreak, "день", "дня", "дней")}</Text></View>
          <View style={styles.streakNumber}><Text style={styles.streakValue}>{userStats.streak}</Text><Text style={styles.streakUnit}>{russianCount(userStats.streak, "день", "дня", "дней").replace(/^\d+\s/, "")}</Text></View>
        </View>

        <View style={styles.achieveHeading}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>КОЛЛЕКЦИЯ</Text><Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: fs(19) }]}>Значки открытий</Text></View><View style={[styles.counter, { backgroundColor: colors.secondary }]}><Text style={[styles.counterText, { color: colors.primary }]}>{unlocked.length} / {achievements.length}</Text></View></View>
        {next ? <View style={[styles.nextCard, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.nextIcon, { backgroundColor: `${next.iconColor}18` }]}><Feather name={next.iconName as keyof typeof Feather.glyphMap} size={19} color={next.iconColor} /></View><View style={{ flex: 1 }}><Text style={[styles.nextEyebrow, { color: colors.mutedForeground }]}>СЛЕДУЮЩИЙ ЗНАЧОК</Text><Text style={[styles.cardTitle, { color: colors.foreground, marginTop: 3 }]}>{next.label}</Text><Text style={[styles.cardSub, { color: colors.mutedForeground, marginTop: 2 }]}>{next.description}</Text></View><Feather name="lock" size={15} color={colors.mutedForeground} /></View> : null}
        <View style={styles.badgesGrid}>
          {(unlocked.length ? unlocked.slice(-6).reverse() : achievements.slice(0, 3)).map((item) => <View key={item.id} style={[styles.badgeCard, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.badgeIcon, { backgroundColor: `${item.iconColor}18` }]}><Feather name={item.iconName as keyof typeof Feather.glyphMap} size={18} color={item.iconColor} /></View><Text style={[styles.badgeLabel, { color: colors.foreground }]} numberOfLines={2}>{item.label}</Text></View>)}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, unit, icon, tint, colors }: { label: string; value: string; unit: string; icon: keyof typeof Feather.glyphMap; tint: string; colors: any }) {
  return <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.statIcon, { backgroundColor: `${tint}18` }]}><Feather name={icon} size={16} color={tint} /></View><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text><View style={styles.statValueRow}><Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text><Text style={[styles.statUnit, { color: colors.subForeground }]}>{unit}</Text></View></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }, content: { paddingHorizontal: 20, gap: 16, width: "100%", maxWidth: 700, alignSelf: "center" }, pageHeading: { marginBottom: 1 }, eyebrow: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1.3, marginBottom: 5 }, title: { fontFamily: "Inter_700Bold", fontWeight: "800" }, sectionTitle: { fontFamily: "Inter_700Bold", fontWeight: "800" },
  passport: { minHeight: 236, borderRadius: 27, padding: 18, overflow: "hidden", shadowColor: "#142A50", shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 9 }, elevation: 4 }, passportGlow: { position: "absolute", right: -65, top: -90, width: 270, height: 270, borderRadius: 150, borderWidth: 1, borderColor: "#DDF1FF18" }, passportTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, passportMark: { flexDirection: "row", alignItems: "center", gap: 6 }, passportMarkText: { color: "#B9D8F3", fontSize: 9, letterSpacing: 1, fontFamily: "Inter_700Bold" }, levelPill: { backgroundColor: "#FFFFFF18", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 5 }, levelPillText: { color: "#D7EAFC", fontSize: 9, letterSpacing: 0.5, fontFamily: "Inter_700Bold" }, passportMain: { minHeight: 142, flexDirection: "row", alignItems: "center" }, passportCopy: { flex: 1, zIndex: 1 }, name: { color: "white", fontSize: 23, fontFamily: "Inter_700Bold", fontWeight: "800", lineHeight: 28 }, passportSub: { color: "#C2D8EC", fontSize: 11, marginTop: 5 }, levelTrack: { height: 6, backgroundColor: "#FFFFFF25", borderRadius: 5, marginTop: 20, overflow: "hidden" }, levelFill: { height: "100%", backgroundColor: "#BFE2FF", borderRadius: 5 }, levelHint: { color: "#BFD8F0", fontSize: 9, marginTop: 6 }, mascotStamp: { width: 112, height: 120, alignItems: "center", justifyContent: "center", marginRight: -2 }, passportBottom: { borderTopWidth: 1, borderTopColor: "#FFFFFF22", paddingTop: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, passportBottomText: { color: "#AAC8E3", fontSize: 8, letterSpacing: 0.8, fontFamily: "Inter_700Bold" }, serial: { flexDirection: "row", alignItems: "center", gap: 3 }, serialLine: { height: 14, width: 3, backgroundColor: "#BCD6ED", opacity: 0.64 },
  statsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 }, seal: { width: 37, height: 37, borderRadius: 13, alignItems: "center", justifyContent: "center" }, statGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 }, statCard: { flexBasis: "47%", flexGrow: 1, minHeight: 111, borderRadius: 18, padding: 12, borderWidth: 1 }, statIcon: { width: 29, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 8 }, statLabel: { fontSize: 10 }, statValueRow: { flexDirection: "row", alignItems: "baseline", gap: 5, marginTop: 2 }, statValue: { fontSize: 22, fontFamily: "Inter_700Bold" }, statUnit: { fontSize: 10 },
  streakCard: { borderRadius: 19, borderWidth: 1, padding: 13, flexDirection: "row", alignItems: "center", gap: 10 }, streakIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: "#FFF0E8", alignItems: "center", justifyContent: "center" }, cardTitle: { fontFamily: "Inter_700Bold", fontSize: 13 }, cardSub: { fontSize: 10, marginTop: 3, lineHeight: 15 }, streakNumber: { alignItems: "center", minWidth: 42 }, streakValue: { color: "#E5785E", fontFamily: "Inter_700Bold", fontSize: 20 }, streakUnit: { color: "#9B7770", fontSize: 9 },
  achieveHeading: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 2 }, counter: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9 }, counterText: { fontFamily: "Inter_700Bold", fontSize: 10 }, nextCard: { borderWidth: 1, borderRadius: 18, padding: 13, flexDirection: "row", alignItems: "center", gap: 10 }, nextIcon: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" }, nextEyebrow: { fontFamily: "Inter_700Bold", fontSize: 8, letterSpacing: 0.8 }, badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 }, badgeCard: { width: "31%", flexGrow: 1, alignItems: "center", padding: 11, borderWidth: 1, borderRadius: 16, gap: 8 }, badgeIcon: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" }, badgeLabel: { fontFamily: "Inter_500Medium", textAlign: "center", fontSize: 9, minHeight: 24 },
});

