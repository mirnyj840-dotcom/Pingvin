import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useApp } from "@/contexts/AppContext";
import { useTheme } from "@/hooks/useTheme";
import Mascot, { MascotMode } from "@/components/Mascot";
import PenguinCareCard from "@/components/PenguinCareCard";
import { chapters, findNode } from "@/data/curriculum";
import { russianCount } from "@/utils/russianCount";

const TIPS = [
  ["Дроби", "Деление на дробь? Переверни вторую и умножай."],
  ["Пифагор", "В прямоугольном треугольнике a² + b² = c²."],
  ["Среднее", "Сложи числа и раздели на их количество."],
  ["Проценты", "x% от числа N — это N × x / 100."],
  ["Вероятность", "Число подходящих исходов раздели на число всех исходов."],
];
const BUBBLES = ["Пойдём решать?", "У тебя получится!", "Ура, новый урок!", "Я рядом ✨"];

function daysUntilOge() {
  const now = new Date();
  let date = new Date(now.getFullYear(), 5, 3);
  if (date < now) date = new Date(now.getFullYear() + 1, 5, 3);
  return Math.ceil((date.getTime() - now.getTime()) / 86400000);
}

export default function HomeScreen() {
  const { colors, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userStats, settings, nextLessonId } = useApp();
  const [mascotMode, setMascotMode] = useState<MascotMode>("idle");
  const [bubble, setBubble] = useState(BUBBLES[0]);
  const reactionIndex = useRef(-1);

  const nextId = nextLessonId();
  const nextNode = nextId ? findNode(nextId) : null;
  const dailyGoal = settings.dailyXpGoal || 50;
  const dailyPct = Math.min(1, userStats.dailyXp / dailyGoal);
  const completeCount = userStats.completedNodeIds.length;
  const allNodes = chapters.reduce((sum, chapter) => sum + chapter.nodes.length, 0);
  const chapter = nextNode ? chapters.find((item) => item.id === nextNode.chapterId) : null;
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  const accuracy = userStats.totalAnswers
    ? Math.round((userStats.correctAnswers / userStats.totalAnswers) * 100)
    : 0;

  useEffect(() => {
    if (mascotMode === "idle") return;
    const timer = setTimeout(() => setMascotMode("idle"), 2200);
    return () => clearTimeout(timer);
  }, [mascotMode]);

  const greetPenguin = () => {
    const reactions: MascotMode[] = ["wave", "jump", "dance", "talk"];
    reactionIndex.current = (reactionIndex.current + 1) % reactions.length;
    const next = reactions[reactionIndex.current];
    setBubble(BUBBLES[Math.floor(Math.random() * BUBBLES.length)]);
    setMascotMode(next);
    void Haptics.selectionAsync();
  };

  const openLesson = async () => {
    if (!nextId) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/lesson/${nextId}`);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (Platform.OS === "web" ? 18 : 10), paddingBottom: insets.bottom + 112 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topline}>
          <View>
            <Text style={[styles.kicker, { color: colors.primary }]}>ПОЛЯРНАЯ АКАДЕМИЯ</Text>
            <Text style={[styles.greeting, { color: colors.foreground, fontSize: fs(24) }]}>Привет, {userStats.name}!</Text>
          </View>
          <View style={[styles.xpBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="star" size={15} color="#F2AA3C" />
            <Text style={[styles.xpText, { color: colors.foreground }]}>{userStats.xp} XP</Text>
          </View>
        </View>

        <LinearGradient
          colors={["#142A50", "#1C4276", "#2E69A8"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.mission}
        >
          <View style={styles.orbitOne} />
          <View style={styles.orbitTwo} />
          <View style={styles.missionTop}>
            <View style={styles.missionLabel}>
              <Feather name="compass" size={13} color="#A9D9FF" />
              <Text style={styles.missionLabelText}>МИССИЯ ДНЯ</Text>
            </View>
            <View style={styles.missionReward}>
              <Text style={styles.rewardText}>⚡ +{nextNode?.xpReward ?? 20} XP</Text>
            </View>
          </View>
          <Text style={[styles.missionTitle, { fontSize: fs(23) }]} numberOfLines={3}>
            {nextNode ? (nextNode.theoryTitle ?? nextNode.label) : "Все задания выполнены!"}
          </Text>
          <Text style={styles.missionSubtitle} numberOfLines={2}>
            {nextNode ? `${chapter?.title ?? "Следующий шаг"} · ${nextNode.label}` : "Ты прошёл весь маршрут. Отличная работа."}
          </Text>
          <View style={styles.mascotStage}>
            <View style={styles.mascotHalo} />
            {mascotMode === "talk" ? (
              <View style={styles.speechBubble}><Text style={styles.speechText}>{bubble}</Text></View>
            ) : null}
            <Mascot size={156} mode={mascotMode} animated onPress={greetPenguin} accessibilityLabel="Поиграть с пингвином" />
            <Text style={styles.mascotHint}>нажми на меня</Text>
          </View>
          <Pressable onPress={() => void openLesson()} style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
            <Text style={styles.startButtonText}>{nextNode ? "Начать миссию" : "На карту пути"}</Text>
            <View style={styles.startIcon}><Feather name="arrow-up-right" size={17} color="#19365D" /></View>
          </Pressable>
          <View style={styles.missionFooter}>
            <View style={styles.footerDot} />
            <Text style={styles.missionFooterText}>{completeCount} из {allNodes} шагов пройдено</Text>
            <View style={styles.footerTrack}><View style={[styles.footerFill, { width: `${Math.min(100, (completeCount / Math.max(1, allNodes)) * 100)}%` }]} /></View>
          </View>
        </LinearGradient>

        <View style={[styles.dailyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.dailyTop}>
            <View style={[styles.dailyIcon, { backgroundColor: "#FFF3D9" }]}><Feather name="sun" size={17} color="#E9A43A" /></View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.foreground, fontSize: fs(15) }]}>Ритм на сегодня</Text>
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>{userStats.dailyXp >= dailyGoal ? "Цель закрыта — красавчик!" : "Чуть-чуть практики каждый день"}</Text>
            </View>
            <Text style={[styles.dailyCount, { color: colors.foreground }]}>{userStats.dailyXp}<Text style={{ color: colors.mutedForeground }}> / {dailyGoal}</Text></Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.track }]}>
            <View style={[styles.progressFill, { width: `${Math.max(4, dailyPct * 100)}%` }]} />
          </View>
          <View style={styles.dailyBottom}>
            <Text style={[styles.dailyFoot, { color: colors.subForeground }]}>{Math.max(0, dailyGoal - userStats.dailyXp)} XP до личного рекорда</Text>
            <View style={styles.daysPill}><Feather name="calendar" size={12} color="#52729A" /><Text style={styles.daysText}>{russianCount(daysUntilOge(), "день", "дня", "дней")} до ОГЭ</Text></View>
          </View>
        </View>

        <PenguinCareCard colors={colors} fs={fs} dailyXp={userStats.dailyXp} dailyGoal={dailyGoal} studentName={userStats.name} />

        <View style={styles.sectionHeading}>
          <View><Text style={[styles.kicker, { color: colors.primary }]}>ТВОЯ ЭКСПЕДИЦИЯ</Text><Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: fs(19) }]}>Растёшь с каждым шагом</Text></View>
          <Pressable onPress={() => router.push("/(tabs)/path")} hitSlop={8} style={styles.linkButton}><Text style={[styles.linkText, { color: colors.primary }]}>К карте</Text><Feather name="arrow-right" size={14} color={colors.primary} /></Pressable>
        </View>
        <View style={styles.statsRow}>
          <MiniStat icon="check-circle" tint="#2A9B79" value={`${completeCount}`} label={russianCount(completeCount, "урок", "урока", "уроков").replace(/^\d+\s/, "")} colors={colors} />
          <MiniStat icon="target" tint="#E5A33B" value={`${accuracy}%`} label="точность" colors={colors} />
          <MiniStat icon="zap" tint="#E37463" value={`${userStats.streak}`} label={`${russianCount(userStats.streak, "день", "дня", "дней").replace(/^\d+\s/, "")} подряд`} colors={colors} />
        </View>

        <View style={[styles.tipCard, { backgroundColor: "#EAF4FF", borderColor: "#D6E8FA" }]}>
          <View style={styles.tipTop}><View style={styles.tipIcon}><Feather name="bookmark" size={16} color="#3579BD" /></View><Text style={styles.tipEyebrow}>МИНУТКА МАТЕМАТИКИ</Text><Text style={styles.tipTag}>{tip[0]}</Text></View>
          <Text style={[styles.tipText, { fontSize: fs(14) }]}>{tip[1]}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function MiniStat({ icon, tint, value, label, colors }: { icon: keyof typeof Feather.glyphMap; tint: string; value: string; label: string; colors: any }) {
  return <View style={[styles.miniStat, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.miniIcon, { backgroundColor: `${tint}18` }]}><Feather name={icon} size={15} color={tint} /></View><Text style={[styles.miniValue, { color: colors.foreground }]}>{value}</Text><Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }, content: { paddingHorizontal: 20, gap: 16, width: "100%", maxWidth: 700, alignSelf: "center" },
  topline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 1 }, kicker: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1.4, marginBottom: 5 }, greeting: { fontFamily: "Inter_700Bold", fontWeight: "800" },
  xpBadge: { height: 38, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 }, xpText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  mission: { minHeight: 320, padding: 20, borderRadius: 28, overflow: "hidden", position: "relative", shadowColor: "#142A50", shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 11 }, elevation: 5 },
  orbitOne: { position: "absolute", width: 250, height: 250, borderRadius: 140, borderWidth: 1, borderColor: "#BBDFFF12", right: -80, top: 20 }, orbitTwo: { position: "absolute", width: 185, height: 185, borderRadius: 100, borderWidth: 1, borderColor: "#BBDFFF14", right: -46, top: 54 },
  missionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, missionLabel: { flexDirection: "row", alignItems: "center", gap: 6 }, missionLabelText: { color: "#B9D8F4", fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1.2 }, missionReward: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: "#FFFFFF18" }, rewardText: { color: "#FFE3A0", fontSize: 11, fontFamily: "Inter_700Bold" },
  missionTitle: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontWeight: "800", lineHeight: 29, width: "70%", marginTop: 16 }, missionSubtitle: { color: "#C2D7EC", fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 5, width: "70%" },
  mascotStage: { position: "absolute", right: 4, top: 69, width: 164, height: 183, alignItems: "center", justifyContent: "center" }, mascotHalo: { position: "absolute", width: 130, height: 130, borderRadius: 70, backgroundColor: "#D7EDFF15", borderColor: "#D7EDFF20", borderWidth: 1, bottom: 20 }, mascotHint: { color: "#C4DDF5", fontSize: 9, fontFamily: "Inter_500Medium", marginTop: -7 }, speechBubble: { position: "absolute", zIndex: 2, top: -12, left: -12, backgroundColor: "#F6FBFF", borderRadius: 14, paddingHorizontal: 11, paddingVertical: 7, maxWidth: 132, shadowColor: "#071B37", shadowOpacity: 0.15, shadowRadius: 8, elevation: 3 }, speechText: { color: "#214167", fontSize: 10, fontFamily: "Inter_700Bold" },
  startButton: { height: 51, marginTop: 22, borderRadius: 17, backgroundColor: "#F4F9FF", paddingLeft: 17, paddingRight: 7, flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "62%" }, startButtonText: { color: "#17365F", fontFamily: "Inter_700Bold", fontSize: 13 }, startIcon: { width: 37, height: 37, borderRadius: 13, backgroundColor: "#DCEBFA", alignItems: "center", justifyContent: "center" }, pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  missionFooter: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 22 }, footerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#9DD3FF" }, missionFooterText: { color: "#C4D8EC", fontSize: 10, fontFamily: "Inter_500Medium" }, footerTrack: { flex: 1, height: 4, borderRadius: 4, backgroundColor: "#FFFFFF24", overflow: "hidden" }, footerFill: { height: 4, borderRadius: 4, backgroundColor: "#A4D7FF" },
  dailyCard: { borderWidth: 1, borderRadius: 22, padding: 15, gap: 12 }, dailyTop: { flexDirection: "row", alignItems: "center", gap: 10 }, dailyIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" }, cardTitle: { fontFamily: "Inter_700Bold" }, cardSub: { fontSize: 10, marginTop: 2 }, dailyCount: { fontFamily: "Inter_700Bold", fontSize: 13 }, progressTrack: { height: 8, borderRadius: 5, overflow: "hidden" }, progressFill: { height: "100%", borderRadius: 5, backgroundColor: "#F1B448" }, dailyBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 7 }, dailyFoot: { fontSize: 10, flex: 1 }, daysPill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#EDF4FB", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 9 }, daysText: { color: "#52729A", fontSize: 9, fontFamily: "Inter_700Bold" },
  sectionHeading: { marginTop: 2, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }, sectionTitle: { fontFamily: "Inter_700Bold", fontWeight: "800" }, linkButton: { flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 3 }, linkText: { fontFamily: "Inter_700Bold", fontSize: 11 }, statsRow: { flexDirection: "row", gap: 9 }, miniStat: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 11, minHeight: 98 }, miniIcon: { width: 29, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 8 }, miniValue: { fontSize: 18, fontFamily: "Inter_700Bold" }, miniLabel: { fontSize: 9, marginTop: 2 },
  tipCard: { borderWidth: 1, borderRadius: 20, padding: 15, gap: 10 }, tipTop: { flexDirection: "row", alignItems: "center", gap: 7 }, tipIcon: { width: 28, height: 28, borderRadius: 9, backgroundColor: "#D9EBFB", alignItems: "center", justifyContent: "center" }, tipEyebrow: { flex: 1, color: "#557A9E", fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 0.6 }, tipTag: { backgroundColor: "#D6E9FB", color: "#3579BD", fontFamily: "Inter_700Bold", fontSize: 9, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4 }, tipText: { color: "#244766", fontFamily: "Inter_500Medium", lineHeight: 21 },
});

