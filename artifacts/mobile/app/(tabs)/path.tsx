import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "@/contexts/AppContext";
import { useTheme } from "@/hooks/useTheme";
import { chapters, LessonNode } from "@/data/curriculum";
import { russianCount } from "@/utils/russianCount";

export default function PathScreen() {
  const { colors, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userStats, nodeStatus } = useApp();
  const total = chapters.reduce((sum, item) => sum + item.nodes.length, 0);
  const completed = chapters.reduce((sum, item) => sum + item.nodes.filter((node) => nodeStatus(node.id) === "done").length, 0);
  const currentChapter = chapters.find((item) => item.nodes.some((node) => nodeStatus(node.id) === "active"))?.id ?? chapters[0]?.id;
  const [expanded, setExpanded] = useState<string | null>(currentChapter);
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + (Platform.OS === "web" ? 20 : 12), paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}><Text style={[styles.eyebrow, { color: colors.primary }]}>КАРТА ЭКСПЕДИЦИИ</Text><Text style={[styles.title, { color: colors.foreground, fontSize: fs(25) }]}>Твой путь</Text><Text style={[styles.subtitle, { color: colors.subForeground }]}>Каждый остров — новая тема. Пройди маршрут в своём темпе.</Text></View>

        <LinearGradient colors={["#142A50", "#224B7B", "#3474AA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mapCard}>
          <View style={styles.mapGlow} />
          <View style={styles.mapTop}><View style={styles.mapIcon}><Feather name="map" size={17} color="#BFE2FF" /></View><View style={{ flex: 1 }}><Text style={styles.mapLabel}>ОБЩИЙ МАРШРУТ</Text><Text style={styles.mapTitle}>К ОГЭ без паники</Text></View><View style={styles.mapPercent}><Text style={styles.percentValue}>{percent}%</Text><Text style={styles.percentLabel}>пути</Text></View></View>
          <View style={styles.mapTrack}><View style={[styles.mapFill, { width: `${Math.max(3, percent)}%` }]} /></View>
          <View style={styles.mapFooter}><Text style={styles.mapFooterText}>{completed} из {total} шагов пройдено</Text><View style={styles.mapFooterTag}><Feather name="award" size={12} color="#FFE29C" /><Text style={styles.mapFooterTagText}>{userStats.xp} XP</Text></View></View>
        </LinearGradient>

        <View style={styles.sectionHeading}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>ТВОИ ОСТАНОВКИ</Text><Text style={[styles.sectionTitle, { color: colors.foreground, fontSize: fs(19) }]}>Выбери главу</Text></View><View style={[styles.chapterCount, { backgroundColor: colors.secondary }]}><Text style={[styles.chapterCountText, { color: colors.primary }]}>{russianCount(chapters.length, "глава", "главы", "глав")}</Text></View></View>

        <View style={styles.chapterList}>
          {chapters.map((chapter, index) => {
            const done = chapter.nodes.filter((node) => nodeStatus(node.id) === "done").length;
            const active = chapter.nodes.some((node) => nodeStatus(node.id) === "active");
            const chapterPercent = chapter.nodes.length ? Math.round((done / chapter.nodes.length) * 100) : 0;
            const isOpen = expanded === chapter.id;
            const locked = !active && done === 0 && index > 0 && chapters[index - 1].nodes.some((node) => nodeStatus(node.id) === "locked");
            return (
              <View key={chapter.id} style={[styles.chapterCard, { backgroundColor: colors.card, borderColor: active ? `${chapter.color}70` : colors.border }]}>
                <Pressable onPress={() => setExpanded(isOpen ? null : chapter.id)} style={({ pressed }) => [styles.chapterButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
                  <View style={[styles.chapterIcon, { backgroundColor: locked ? colors.track : `${chapter.color}18` }]}><Feather name={(locked ? "lock" : chapter.iconName) as keyof typeof Feather.glyphMap} size={18} color={locked ? colors.mutedForeground : chapter.color} /></View>
                  <View style={styles.chapterInfo}><View style={styles.chapterNameRow}><Text style={[styles.chapterName, { color: colors.foreground, fontSize: fs(14) }]} numberOfLines={1}>{chapter.title}</Text>{active ? <View style={styles.activePill}><View style={styles.activeDot} /><Text style={styles.activeText}>СЕЙЧАС</Text></View> : null}</View><Text style={[styles.chapterDescription, { color: colors.mutedForeground }]} numberOfLines={1}>{chapter.description}</Text><View style={[styles.chapterTrack, { backgroundColor: colors.track }]}><View style={[styles.chapterFill, { width: `${chapterPercent}%`, backgroundColor: chapter.color }]} /></View></View>
                  <View style={styles.chapterMeta}><Text style={[styles.chapterPercent, { color: chapter.color }]}>{chapterPercent}%</Text><Feather name={isOpen ? "chevron-up" : "chevron-down"} size={15} color={colors.mutedForeground} /></View>
                </Pressable>
                {isOpen ? <View style={[styles.lessonList, { borderTopColor: colors.border }]}>{chapter.nodes.map((node, nodeIndex) => <LessonRow key={node.id} node={node} index={nodeIndex} status={nodeStatus(node.id)} color={chapter.color} colors={colors} fs={fs} onPress={() => nodeStatus(node.id) !== "locked" && router.push(`/lesson/${node.id}`)} />)}</View> : null}
              </View>
            );
          })}
        </View>
        <View style={[styles.teacherNote, { backgroundColor: "#EAF4FF", borderColor: "#D6E8FA" }]}><Feather name="book-open" size={16} color="#3579BD" /><Text style={[styles.teacherNoteText, { fontSize: fs(11) }]}>Теория и задания в маршруте подготовлены преподавателями.</Text></View>
      </ScrollView>
    </View>
  );
}

function LessonRow({ node, index, status, color, colors, fs, onPress }: { node: LessonNode; index: number; status: "locked" | "active" | "done"; color: string; colors: any; fs: (value: number) => number; onPress: () => void }) {
  const icon = status === "done" ? "check" : status === "locked" ? "lock" : node.type === "theory" ? "book-open" : node.type === "boss" ? "zap" : node.type === "practice" ? "edit-3" : "help-circle";
  return <Pressable onPress={onPress} disabled={status === "locked"} style={({ pressed }) => [styles.lessonRow, status === "locked" && styles.locked, pressed && styles.pressed]}>
    <View style={[styles.lessonIndex, { backgroundColor: status === "done" ? "#E8F5EF" : status === "active" ? `${color}18` : colors.track }]}><Feather name={icon} size={14} color={status === "done" ? "#2A9B79" : status === "active" ? color : colors.mutedForeground} /></View>
    <View style={{ flex: 1 }}><Text style={[styles.lessonTitle, { color: status === "locked" ? colors.mutedForeground : colors.foreground, fontSize: fs(12) }]} numberOfLines={1}>{node.theoryTitle ?? node.label}</Text><Text style={[styles.lessonSub, { color: colors.mutedForeground }]}>{node.label} · {node.xpReward} XP</Text></View>
    {status === "active" ? <View style={[styles.goPill, { backgroundColor: color }]}><Text style={styles.goText}>ИДТИ</Text><Feather name="arrow-right" size={11} color="white" /></View> : status === "done" ? <Text style={styles.doneLabel}>готово</Text> : <Text style={[styles.stepNumber, { color: colors.mutedForeground }]}>{String(index + 1).padStart(2, "0")}</Text>}
  </Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }, content: { paddingHorizontal: 20, gap: 16, width: "100%", maxWidth: 700, alignSelf: "center" }, heading: { marginBottom: 1 }, eyebrow: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1.3, marginBottom: 5 }, title: { fontFamily: "Inter_700Bold", fontWeight: "800" }, subtitle: { fontSize: 11, lineHeight: 16, marginTop: 5 },
  mapCard: { borderRadius: 25, padding: 18, overflow: "hidden", shadowColor: "#142A50", shadowOpacity: 0.15, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 4 }, mapGlow: { position: "absolute", right: -74, top: -98, width: 255, height: 255, borderRadius: 130, borderWidth: 1, borderColor: "#DDF1FF14" }, mapTop: { flexDirection: "row", alignItems: "center", gap: 10 }, mapIcon: { width: 39, height: 39, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF18" }, mapLabel: { color: "#B5D4EF", fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 1 }, mapTitle: { color: "white", fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 3 }, mapPercent: { alignItems: "flex-end" }, percentValue: { color: "#FFFFFF", fontSize: 24, fontFamily: "Inter_700Bold" }, percentLabel: { color: "#B9D2EA", fontSize: 9 }, mapTrack: { height: 7, borderRadius: 5, marginTop: 21, backgroundColor: "#FFFFFF24", overflow: "hidden" }, mapFill: { height: "100%", borderRadius: 5, backgroundColor: "#B5E0FF" }, mapFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 9 }, mapFooterText: { color: "#C2D8EC", fontSize: 10 }, mapFooterTag: { flexDirection: "row", alignItems: "center", gap: 4 }, mapFooterTagText: { color: "#FFE29C", fontSize: 10, fontFamily: "Inter_700Bold" },
  sectionHeading: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 2 }, sectionTitle: { fontFamily: "Inter_700Bold", fontWeight: "800" }, chapterCount: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9 }, chapterCountText: { fontFamily: "Inter_700Bold", fontSize: 10 }, chapterList: { gap: 10 }, chapterCard: { borderWidth: 1, borderRadius: 19, overflow: "hidden" }, chapterButton: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 10 }, chapterIcon: { width: 41, height: 41, borderRadius: 14, alignItems: "center", justifyContent: "center" }, chapterInfo: { flex: 1, minWidth: 0 }, chapterNameRow: { flexDirection: "row", alignItems: "center", gap: 6 }, chapterName: { flexShrink: 1, fontFamily: "Inter_700Bold" }, chapterDescription: { fontSize: 9, marginTop: 3 }, chapterTrack: { height: 4, borderRadius: 4, marginTop: 8, overflow: "hidden" }, chapterFill: { height: "100%", borderRadius: 4 }, chapterMeta: { alignItems: "flex-end", gap: 7, minWidth: 31 }, chapterPercent: { fontFamily: "Inter_700Bold", fontSize: 11 }, activePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#E7F5EF", borderRadius: 6, paddingHorizontal: 5, paddingVertical: 3 }, activeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#2A9B79" }, activeText: { color: "#2A9B79", fontSize: 7, fontFamily: "Inter_700Bold" },
  lessonList: { borderTopWidth: 1, paddingHorizontal: 12, paddingVertical: 5 }, lessonRow: { minHeight: 57, flexDirection: "row", alignItems: "center", gap: 9 }, lessonIndex: { width: 29, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center" }, lessonTitle: { fontFamily: "Inter_700Bold" }, lessonSub: { fontSize: 9, marginTop: 3 }, goPill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 9 }, goText: { color: "white", fontFamily: "Inter_700Bold", fontSize: 8, letterSpacing: 0.4 }, doneLabel: { color: "#2A9B79", fontSize: 9, fontFamily: "Inter_700Bold" }, stepNumber: { fontFamily: "Inter_700Bold", fontSize: 10 }, locked: { opacity: 0.68 }, pressed: { opacity: 0.78 }, teacherNote: { borderWidth: 1, borderRadius: 15, padding: 12, flexDirection: "row", alignItems: "center", gap: 9 }, teacherNoteText: { color: "#355C7B", fontFamily: "Inter_500Medium", flex: 1, lineHeight: 16 },
});

