import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import THEMES, { ThemeId } from "@/constants/themes";
import type { DailyXpGoal, FontSize } from "@/contexts/AppContext";

const GOALS: DailyXpGoal[] = [25, 50, 100, 150];
const FONT_OPTIONS: { id: FontSize; label: string; sample: string }[] = [
  { id: "small", label: "Компактно", sample: "Аа" },
  { id: "medium", label: "Обычно", sample: "Аа" },
  { id: "large", label: "Крупно", sample: "Аа" },
];
const AVATAR_COLORS = ["#3978E8", "#2A9B79", "#E5A33B", "#8D70D7", "#E5785E", "#26A9C6", "#E5689B", "#1F344F"];

export default function SettingsScreen() {
  const { colors, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, resetProgress } = useApp();
  const { session, signOut } = useAuth();
  const top = insets.top + (Platform.OS === "web" ? 20 : 12);
  const choose = async (patch: Parameters<typeof updateSettings>[0]) => {
    await Haptics.selectionAsync();
    await updateSettings(patch);
  };

  const reset = () => {
    const run = () => void resetProgress();
    if (Platform.OS === "web") { if (window.confirm("Весь прогресс, XP и стрик будут удалены. Это действие нельзя отменить.")) run(); return; }
    Alert.alert("Сбросить прогресс?", "Весь прогресс, XP и стрик будут удалены. Это действие нельзя отменить.", [{ text: "Отмена", style: "cancel" }, { text: "Сбросить", style: "destructive", onPress: run }]);
  };
  const logout = () => {
    const run = () => { void signOut().catch(() => Alert.alert("Не удалось выйти", "Проверьте соединение и попробуйте снова.")); };
    if (Platform.OS === "web") { if (window.confirm("Выйти из аккаунта? Прогресс останется в облаке.")) run(); return; }
    Alert.alert("Выйти из аккаунта?", "Прогресс останется в облаке и будет доступен после повторного входа.", [{ text: "Отмена", style: "cancel" }, { text: "Выйти", style: "destructive", onPress: run }]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: top, paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}><Text style={[styles.eyebrow, { color: colors.primary }]}>ПОД ТВОЙ РИТМ</Text><Text style={[styles.title, { color: colors.foreground, fontSize: fs(25) }]}>Настроить академию</Text><Text style={[styles.subtitle, { color: colors.subForeground }]}>Выбери удобный вид и темп занятий.</Text></View>

        <SectionHeading icon="droplet" title="Внешний вид" note="ТЕМА И ЦВЕТ" colors={colors} />
        <View style={[styles.themePanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.themeRow}>
            {(Object.values(THEMES) as (typeof THEMES)[ThemeId][]).map((theme) => {
              const active = settings.theme === theme.id;
              return <Pressable key={theme.id} onPress={() => void choose({ theme: theme.id })} style={({ pressed }) => [styles.themeOption, { borderColor: active ? theme.colors.primary : theme.colors.border, backgroundColor: theme.colors.background, opacity: pressed ? 0.8 : 1 }]}>
                <View style={[styles.themePreview, { backgroundColor: theme.colors.card }]}><View style={[styles.previewOrb, { backgroundColor: theme.colors.primary }]} /><View style={[styles.previewLine, { backgroundColor: theme.colors.primary + "60" }]} /><View style={[styles.previewLineShort, { backgroundColor: theme.colors.border }]} /></View>
                <Text style={[styles.themeName, { color: theme.colors.foreground }]} numberOfLines={1}>{theme.nameRu}</Text>
                {active ? <View style={[styles.checkMark, { backgroundColor: theme.colors.primary }]}><Feather name="check" size={10} color="white" /></View> : null}
              </Pressable>;
            })}
          </ScrollView>
          <Text style={[styles.inlineLabel, { color: colors.subForeground }]}>Цвет профиля</Text>
          <View style={styles.colorRow}>{AVATAR_COLORS.map((value) => <Pressable key={value} onPress={() => void choose({ avatarColor: value })} accessibilityRole="button" accessibilityLabel={`Выбрать цвет ${value}`} style={[styles.colorChoice, { backgroundColor: value, borderColor: settings.avatarColor === value ? colors.foreground : "transparent", borderWidth: settings.avatarColor === value ? 2 : 0 }]}>{settings.avatarColor === value ? <Feather name="check" size={13} color="white" /> : null}</Pressable>)}</View>
        </View>

        <SectionHeading icon="target" title="Твой темп" note="ЦЕЛЬ НА ДЕНЬ" colors={colors} />
        <View style={[styles.goalPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.goalIntro}><View style={[styles.goalIcon, { backgroundColor: "#FFF3D9" }]}><Feather name="sun" size={17} color="#E5A33B" /></View><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.foreground }]}>Сколько XP в день?</Text><Text style={[styles.rowCaption, { color: colors.mutedForeground }]}>Небольшой шаг — тоже прогресс.</Text></View></View>
          <View style={styles.goalRow}>{GOALS.map((goal) => { const active = settings.dailyXpGoal === goal; return <Pressable key={goal} onPress={() => void choose({ dailyXpGoal: goal })} style={[styles.goalOption, { backgroundColor: active ? colors.primary : colors.secondary, borderColor: active ? colors.primary : colors.border }]}><Text style={[styles.goalOptionText, { color: active ? "white" : colors.foreground }]}>{goal}</Text><Text style={[styles.goalOptionUnit, { color: active ? "#FFFFFFC9" : colors.mutedForeground }]}>XP</Text></Pressable>; })}</View>
        </View>

        <SectionHeading icon="sliders" title="Удобство" note="ЧИТАЕМОСТЬ И ЗВУК" colors={colors} />
        <View style={[styles.preferencePanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.inlineLabel, { color: colors.subForeground, marginTop: 1 }]}>Размер текста</Text>
          <View style={styles.fontRow}>{FONT_OPTIONS.map((option) => { const active = settings.fontSize === option.id; return <Pressable key={option.id} onPress={() => void choose({ fontSize: option.id })} style={[styles.fontOption, { backgroundColor: active ? colors.secondary : "transparent", borderColor: active ? colors.primary : colors.border }]}><Text style={[styles.fontSample, { color: active ? colors.primary : colors.foreground, fontSize: option.id === "small" ? 16 : option.id === "large" ? 23 : 19 }]}>{option.sample}</Text><Text style={[styles.fontLabel, { color: active ? colors.primary : colors.subForeground }]}>{option.label}</Text></Pressable>; })}</View>
          <PreferenceToggle title="Звуковые сигналы" caption="Мягкие звуки в заданиях" icon="volume-2" value={settings.soundEnabled} onChange={(value) => void choose({ soundEnabled: value })} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <PreferenceToggle title="Виброотклик" caption="Короткий сигнал на телефоне" icon="smartphone" value={settings.vibrationEnabled} onChange={(value) => void choose({ vibrationEnabled: value })} colors={colors} />
        </View>

        <View style={[styles.accountCard, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.accountIcon, { backgroundColor: colors.secondary }]}><Feather name="user" size={16} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.foreground }]}>Твой аккаунт</Text><Text style={[styles.rowCaption, { color: colors.mutedForeground }]} numberOfLines={1}>{session?.user.email ?? "Профиль сохранён на устройстве"}</Text></View><View style={styles.cloudStatus}><View style={styles.cloudDot} /><Text style={styles.cloudText}>синхронно</Text></View></View>

        <View style={styles.accountActions}><Pressable onPress={reset} style={({ pressed }) => [styles.actionButton, { backgroundColor: "#FFF0EE", opacity: pressed ? 0.75 : 1 }]}><Feather name="rotate-ccw" size={15} color="#C55F56" /><Text style={styles.resetText}>Сбросить прогресс</Text></Pressable><Pressable onPress={logout} style={({ pressed }) => [styles.actionButton, { backgroundColor: colors.secondary, opacity: pressed ? 0.75 : 1 }]}><Feather name="log-out" size={15} color={colors.subForeground} /><Text style={[styles.logoutText, { color: colors.subForeground }]}>Выйти из аккаунта</Text></Pressable></View>
        <Text style={[styles.version, { color: colors.mutedForeground }]}>Пингвин · подготовка к ОГЭ</Text>
      </ScrollView>
    </View>
  );
}

function SectionHeading({ icon, title, note, colors }: { icon: keyof typeof Feather.glyphMap; title: string; note: string; colors: any }) {
  return <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: colors.secondary }]}><Feather name={icon} size={15} color={colors.primary} /></View><Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.sectionNote, { color: colors.mutedForeground }]}>{note}</Text></View>;
}

function PreferenceToggle({ title, caption, icon, value, onChange, colors }: { title: string; caption: string; icon: keyof typeof Feather.glyphMap; value: boolean; onChange: (value: boolean) => void; colors: any }) {
  return <View style={styles.toggleRow}><View style={[styles.toggleIcon, { backgroundColor: colors.secondary }]}><Feather name={icon} size={15} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.rowCaption, { color: colors.mutedForeground }]}>{caption}</Text></View><Switch value={value} onValueChange={onChange} trackColor={{ false: colors.track, true: colors.primary + "90" }} thumbColor={value ? colors.primary : "#FFFFFF"} />
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }, content: { paddingHorizontal: 20, gap: 12, width: "100%", maxWidth: 700, alignSelf: "center" }, heading: { marginBottom: 8 }, eyebrow: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1.3, marginBottom: 5 }, title: { fontFamily: "Inter_700Bold", fontWeight: "800" }, subtitle: { fontSize: 11, marginTop: 5 }, sectionHeading: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 7 }, sectionIcon: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center" }, sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 14, flex: 1 }, sectionNote: { fontSize: 8, letterSpacing: 0.5 },
  themePanel: { borderWidth: 1, borderRadius: 19, paddingVertical: 13, gap: 12 }, themeRow: { gap: 9, paddingHorizontal: 12 }, themeOption: { width: 96, minHeight: 103, padding: 8, borderRadius: 14, borderWidth: 1, position: "relative", justifyContent: "space-between" }, themePreview: { height: 58, borderRadius: 9, padding: 8, justifyContent: "flex-end", overflow: "hidden" }, previewOrb: { position: "absolute", right: 7, top: 7, width: 19, height: 19, borderRadius: 10 }, previewLine: { width: 48, height: 5, borderRadius: 5, marginBottom: 4 }, previewLineShort: { width: 29, height: 4, borderRadius: 4 }, themeName: { fontFamily: "Inter_700Bold", fontSize: 9, marginTop: 7 }, checkMark: { position: "absolute", right: 5, top: 5, width: 17, height: 17, borderRadius: 9, alignItems: "center", justifyContent: "center" }, inlineLabel: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.3, paddingHorizontal: 13 }, colorRow: { flexDirection: "row", justifyContent: "space-between", gap: 7, paddingHorizontal: 13 }, colorChoice: { width: 27, height: 27, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  goalPanel: { borderWidth: 1, borderRadius: 19, padding: 13, gap: 13 }, goalIntro: { flexDirection: "row", alignItems: "center", gap: 9 }, goalIcon: { width: 37, height: 37, borderRadius: 13, alignItems: "center", justifyContent: "center" }, rowTitle: { fontFamily: "Inter_700Bold", fontSize: 11 }, rowCaption: { fontSize: 9, marginTop: 3 }, goalRow: { flexDirection: "row", gap: 7 }, goalOption: { flex: 1, height: 55, borderWidth: 1, borderRadius: 13, alignItems: "center", justifyContent: "center" }, goalOptionText: { fontFamily: "Inter_700Bold", fontSize: 15 }, goalOptionUnit: { fontSize: 8, marginTop: 1 },
  preferencePanel: { borderWidth: 1, borderRadius: 19, padding: 13, gap: 12 }, fontRow: { flexDirection: "row", gap: 7, marginBottom: 4 }, fontOption: { flex: 1, height: 62, borderWidth: 1, borderRadius: 13, alignItems: "center", justifyContent: "center", gap: 2 }, fontSample: { fontFamily: "Inter_700Bold" }, fontLabel: { fontFamily: "Inter_500Medium", fontSize: 8 }, toggleRow: { flexDirection: "row", alignItems: "center", gap: 9, minHeight: 45 }, toggleIcon: { width: 31, height: 31, borderRadius: 11, alignItems: "center", justifyContent: "center" }, divider: { height: StyleSheet.hairlineWidth },
  accountCard: { marginTop: 4, borderWidth: 1, borderRadius: 18, padding: 12, flexDirection: "row", alignItems: "center", gap: 9 }, accountIcon: { width: 35, height: 35, borderRadius: 12, alignItems: "center", justifyContent: "center" }, cloudStatus: { flexDirection: "row", alignItems: "center", gap: 4 }, cloudDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#2A9B79" }, cloudText: { color: "#2A9B79", fontFamily: "Inter_700Bold", fontSize: 8 }, accountActions: { gap: 7 }, actionButton: { height: 43, borderRadius: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 }, resetText: { color: "#C55F56", fontFamily: "Inter_700Bold", fontSize: 10 }, logoutText: { fontFamily: "Inter_700Bold", fontSize: 10 }, version: { textAlign: "center", fontSize: 9, paddingTop: 3 },
});

