import React, { useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import Mascot from "@/components/Mascot";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { REGISTRATION_COLORS } from "@/constants/colors";

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const colors = REGISTRATION_COLORS;
  const { completeOnboarding } = useApp();
  const { signOut } = useAuth();
  const [surname, setSurname] = useState("");
  const [firstName, setFirstName] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [groupNumber, setGroupNumber] = useState("");
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);

  const finish = async () => {
    if (finishing) return;
    Keyboard.dismiss();
    if (!surname.trim() || !firstName.trim() || !patronymic.trim() || !groupNumber.trim()) {
      setError("Заполни все поля, чтобы создать профиль.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setError(""); setFinishing(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await completeOnboarding(firstName.trim(), "penguin", { surname, patronymic, groupNumber });
      router.replace("/(tabs)");
    } finally { setFinishing(false); }
  };

  const leaveAccount = async () => {
    if (finishing) return;
    setFinishing(true); setError("");
    try { await signOut(); router.replace("/auth"); }
    catch { setError("Не получилось выйти. Попробуй ещё раз."); }
    finally { setFinishing(false); }
  };
  const maxWidth = Math.min(Math.max(width - 36, 280), 460);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + (Platform.OS === "web" ? 14 : 8) }]}>
      <KeyboardAwareScrollViewCompat style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 22 }]} bottomOffset={74} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ width: maxWidth }}>
          <LinearGradient colors={["#142A50", "#224B7B", "#3474AA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroGlow} /><View style={styles.brandLine}><View style={styles.brandIcon}><Feather name="compass" size={14} color="#BFE2FF" /></View><Text style={styles.brandText}>ПОЛЯРНАЯ АКАДЕМИЯ</Text></View>
            <View style={styles.heroCopy}><Text style={styles.heroTitle}>Давай знакомиться!</Text><Text style={styles.heroSub}>Соберём твой личный учебный паспорт.</Text></View>
            <View style={styles.mascot}><View style={styles.halo} /><Mascot size={97} mode="wave" /></View>
          </LinearGradient>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.formHeading}><View><Text style={[styles.formTitle, { color: colors.foreground }]}>Как тебя зовут?</Text><Text style={[styles.formSubtitle, { color: colors.mutedForeground }]}>Это поможет сохранить результаты занятий.</Text></View><View style={styles.stepBadge}><Text style={styles.stepText}>01 / 01</Text></View></View>
            <View style={styles.fields}>
              <ProfileInput label="ФАМИЛИЯ" value={surname} onChange={(value) => { setSurname(value); setError(""); }} placeholder="Иванов" colors={colors} autoComplete="family-name" />
              <ProfileInput label="ИМЯ" value={firstName} onChange={(value) => { setFirstName(value); setError(""); }} placeholder="Алексей" colors={colors} autoComplete="given-name" />
              <ProfileInput label="ОТЧЕСТВО" value={patronymic} onChange={(value) => { setPatronymic(value); setError(""); }} placeholder="Сергеевич" colors={colors} />
              <ProfileInput label="НОМЕР ГРУППЫ" value={groupNumber} onChange={(value) => { setGroupNumber(value.replace(/[^0-9А-Яа-яA-Za-z-]/g, "")); setError(""); }} placeholder="Например, 9А" colors={colors} returnKeyType="done" />
            </View>
            {error ? <View style={styles.errorLine}><Feather name="alert-circle" size={15} color={colors.error} /><Text style={[styles.errorText, { color: colors.error }]}>{error}</Text></View> : null}
            <Pressable testID="register-button" accessibilityRole="button" disabled={finishing} onPress={() => void finish()} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary, opacity: pressed || finishing ? 0.8 : 1 }]}><Text style={styles.primaryText}>{finishing ? "Сохраняю…" : "Создать паспорт"}</Text><View style={styles.buttonIcon}><Feather name="arrow-right" size={16} color={colors.primary} /></View></Pressable>
            <Pressable testID="logout-button" accessibilityRole="button" disabled={finishing} onPress={() => void leaveAccount()} style={styles.logoutButton}><Feather name="log-out" size={14} color={colors.mutedForeground} /><Text style={[styles.logoutText, { color: colors.mutedForeground }]}>Выйти из аккаунта</Text></Pressable>
          </View>
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>Позже имя и группу можно будет посмотреть в профиле</Text>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

function ProfileInput({ label, value, onChange, placeholder, colors, autoComplete, returnKeyType }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; colors: typeof REGISTRATION_COLORS; autoComplete?: "family-name" | "given-name"; returnKeyType?: "done" }) {
  return <View style={styles.fieldGroup}><Text style={[styles.fieldLabel, { color: colors.foreground }]}>{label}</Text><View style={[styles.inputShell, { backgroundColor: colors.background, borderColor: colors.border }]}><TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.mutedForeground} autoCapitalize="words" autoCorrect={false} autoComplete={autoComplete} returnKeyType={returnKeyType} maxLength={32} style={[styles.input, { color: colors.foreground }]} /></View></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 }, scroll: { flex: 1 }, scrollContent: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  hero: { minHeight: 164, borderTopLeftRadius: 27, borderTopRightRadius: 27, padding: 18, overflow: "hidden", position: "relative" }, heroGlow: { position: "absolute", right: -52, top: -98, width: 230, height: 230, borderRadius: 120, borderWidth: 1, borderColor: "#DDF1FF15" }, brandLine: { flexDirection: "row", alignItems: "center", gap: 7 }, brandIcon: { width: 26, height: 26, borderRadius: 9, backgroundColor: "#FFFFFF18", alignItems: "center", justifyContent: "center" }, brandText: { color: "#BCD8F2", fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 1 }, heroCopy: { marginTop: 16, width: "69%", zIndex: 1 }, heroTitle: { color: "white", fontFamily: "Inter_700Bold", fontSize: 21, lineHeight: 26 }, heroSub: { color: "#C2D8EC", fontFamily: "Inter_400Regular", fontSize: 10, lineHeight: 15, marginTop: 6 }, mascot: { position: "absolute", right: 2, bottom: 1, width: 110, height: 117, alignItems: "center", justifyContent: "center" }, halo: { position: "absolute", width: 85, height: 85, borderRadius: 45, backgroundColor: "#D7EDFF15", borderColor: "#D7EDFF20", borderWidth: 1, bottom: 8 },
  card: { borderWidth: 1, borderTopWidth: 0, borderBottomLeftRadius: 27, borderBottomRightRadius: 27, padding: 18, shadowColor: "#183655", shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 }, formHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, formTitle: { fontFamily: "Inter_700Bold", fontSize: 18 }, formSubtitle: { fontFamily: "Inter_400Regular", fontSize: 9, marginTop: 4 }, stepBadge: { backgroundColor: "#EAF4FF", borderRadius: 9, paddingHorizontal: 7, paddingVertical: 5 }, stepText: { color: "#3579BD", fontFamily: "Inter_700Bold", fontSize: 8, letterSpacing: 0.5 }, fields: { gap: 9, marginTop: 16 }, fieldGroup: { gap: 4 }, fieldLabel: { fontFamily: "Inter_700Bold", fontSize: 8, letterSpacing: 0.8 }, inputShell: { minHeight: 43, borderWidth: 1, borderRadius: 12, justifyContent: "center", paddingHorizontal: 11 }, input: { height: 41, paddingVertical: 0, fontFamily: "Inter_400Regular", fontSize: 11 }, errorLine: { flexDirection: "row", gap: 6, alignItems: "flex-start", marginTop: 9 }, errorText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 9, lineHeight: 14 }, primaryButton: { height: 48, borderRadius: 15, paddingLeft: 15, paddingRight: 6, marginTop: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, primaryText: { color: "white", fontFamily: "Inter_700Bold", fontSize: 11 }, buttonIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: "white", alignItems: "center", justifyContent: "center" }, logoutButton: { alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 12, paddingHorizontal: 10 }, logoutText: { fontFamily: "Inter_500Medium", fontSize: 9 }, footer: { textAlign: "center", fontSize: 9, paddingVertical: 12 },
});

