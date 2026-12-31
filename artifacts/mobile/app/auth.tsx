import React, { useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import Mascot from "@/components/Mascot";
import { REGISTRATION_COLORS } from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

type AuthMode = "signIn" | "signUp" | "recover";

function getAuthErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/invalid login credentials/i.test(message)) return "Неверный email или пароль.";
  if (/email not confirmed/i.test(message)) return "Сначала подтверди email по ссылке из письма.";
  if (/already registered/i.test(message)) return "Аккаунт с таким email уже есть. Попробуй войти.";
  if (/password/i.test(message) && /length|characters|short|least/i.test(message)) return "Пароль должен содержать не менее 8 символов.";
  if (/rate limit/i.test(message)) return "Слишком много попыток. Подожди немного и попробуй снова.";
  return "Не удалось выполнить запрос. Проверь соединение и попробуй снова.";
}

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { signIn, signUp, sendPasswordReset } = useAuth();
  const colors = REGISTRATION_COLORS;
  const [mode, setMode] = useState<AuthMode>("signUp");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    Keyboard.dismiss();
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setError("Введи корректный email."); setMessage(""); return; }
    if (mode !== "recover" && !password) { setError("Введи пароль."); setMessage(""); return; }
    if (mode === "signUp" && password.length < 8) { setError("Пароль должен содержать не менее 8 символов."); setMessage(""); return; }
    setError(""); setMessage(""); setSubmitting(true);
    try {
      if (mode === "recover") {
        await sendPasswordReset(normalizedEmail);
        setMessage("Если аккаунт с таким email существует, мы отправили ссылку для восстановления.");
      } else if (mode === "signIn") await signIn(normalizedEmail, password);
      else {
        const { requiresEmailConfirmation } = await signUp(normalizedEmail, password);
        if (requiresEmailConfirmation) { setMode("signIn"); setMessage("Проверь почту и подтверди email. Затем войди с тем же паролем."); }
      }
    } catch (caught) { setError(getAuthErrorMessage(caught)); }
    finally { setSubmitting(false); }
  };

  const setAuthMode = (next: AuthMode) => { setMode(next); setError(""); setMessage(""); };
  const maxWidth = Math.min(Math.max(width - 36, 280), 460);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top + (Platform.OS === "web" ? 14 : 8) }]}>
      <KeyboardAwareScrollViewCompat style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 22 }]} bottomOffset={74} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ width: maxWidth }}>
          <LinearGradient colors={["#142A50", "#224B7B", "#3474AA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={styles.brandLine}><View style={styles.brandIcon}><Feather name="compass" size={14} color="#BFE2FF" /></View><Text style={styles.brandName}>ПОЛЯРНАЯ АКАДЕМИЯ</Text></View>
            <View style={styles.heroCopy}><Text style={styles.heroTitle}>{mode === "recover" ? "Вернём тебя в путь" : "Твоя экспедиция начинается здесь"}</Text><Text style={styles.heroSub}>Математика маленькими шагами. Пингвин уже ждёт.</Text></View>
            <View style={styles.heroMascot}><View style={styles.mascotHalo} /><Mascot size={107} mode="idle" animated /></View>
          </LinearGradient>

          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>{mode === "recover" ? "Новый маршрут" : mode === "signIn" ? "С возвращением!" : "Создать аккаунт"}</Text>
            <Text style={[styles.formSubtitle, { color: colors.mutedForeground }]}>{mode === "recover" ? "Отправим ссылку для смены пароля." : mode === "signIn" ? "Продолжим с того места, где остановились." : "Сохраним твой прогресс и открытия."}</Text>

            {mode !== "recover" ? <View style={[styles.modeSwitch, { backgroundColor: colors.background }]}><Pressable onPress={() => setAuthMode("signUp")} style={[styles.modeButton, mode === "signUp" && { backgroundColor: colors.card, shadowColor: "#12274C", shadowOpacity: 0.06, shadowRadius: 5, elevation: 1 }]}><Text style={[styles.modeText, { color: mode === "signUp" ? colors.foreground : colors.mutedForeground }]}>Регистрация</Text></Pressable><Pressable onPress={() => setAuthMode("signIn")} style={[styles.modeButton, mode === "signIn" && { backgroundColor: colors.card, shadowColor: "#12274C", shadowOpacity: 0.06, shadowRadius: 5, elevation: 1 }]}><Text style={[styles.modeText, { color: mode === "signIn" ? colors.foreground : colors.mutedForeground }]}>Войти</Text></Pressable></View> : null}

            <View style={styles.fields}>
              <View style={styles.fieldGroup}><Text style={[styles.fieldLabel, { color: colors.foreground }]}>EMAIL</Text><View style={[styles.inputShell, { backgroundColor: colors.background, borderColor: colors.border }]}><Feather name="mail" size={16} color={colors.mutedForeground} /><TextInput testID="email-input" value={email} onChangeText={(value) => { setEmail(value); setError(""); }} placeholder="ты@example.com" placeholderTextColor={colors.mutedForeground} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType={mode === "recover" ? "send" : "next"} onSubmitEditing={() => mode === "recover" && void submit()} style={[styles.input, { color: colors.foreground }]} /></View></View>
              {mode !== "recover" ? <View style={styles.fieldGroup}><Text style={[styles.fieldLabel, { color: colors.foreground }]}>ПАРОЛЬ</Text><View style={[styles.inputShell, { backgroundColor: colors.background, borderColor: colors.border }]}><Feather name="lock" size={16} color={colors.mutedForeground} /><TextInput testID="password-input" value={password} onChangeText={(value) => { setPassword(value); setError(""); }} placeholder="Не меньше 8 символов" placeholderTextColor={colors.mutedForeground} secureTextEntry={!passwordVisible} autoCapitalize="none" autoCorrect={false} autoComplete={mode === "signIn" ? "current-password" : "new-password"} textContentType={mode === "signIn" ? "password" : "newPassword"} returnKeyType="go" onSubmitEditing={() => void submit()} style={[styles.input, { color: colors.foreground }]} /><Pressable onPress={() => setPasswordVisible(!passwordVisible)} accessibilityRole="button" accessibilityLabel={passwordVisible ? "Скрыть пароль" : "Показать пароль"} hitSlop={8}><Feather name={passwordVisible ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} /></Pressable></View></View> : null}
            </View>

            {error ? <View style={styles.feedback}><Feather name="alert-circle" size={15} color={colors.error} /><Text style={[styles.feedbackText, { color: colors.error }]}>{error}</Text></View> : null}
            {message ? <View style={[styles.feedback, styles.successFeedback]}><Feather name="check-circle" size={15} color="#258B63" /><Text style={[styles.feedbackText, { color: "#258B63" }]}>{message}</Text></View> : null}

            <Pressable testID="auth-submit-button" accessibilityRole="button" disabled={submitting} onPress={() => void submit()} style={({ pressed }) => [styles.submitButton, { backgroundColor: colors.primary, opacity: pressed || submitting ? 0.82 : 1 }]}><Text style={styles.submitText}>{submitting ? "Секунду…" : mode === "recover" ? "Отправить ссылку" : mode === "signIn" ? "Войти в академию" : "Начать экспедицию"}</Text><View style={styles.submitIcon}><Feather name={mode === "recover" ? "mail" : "arrow-right"} size={16} color={colors.primary} /></View></Pressable>
            {mode !== "recover" ? <Pressable onPress={() => setAuthMode("recover")} style={styles.recoverLink}><Text style={[styles.recoverText, { color: colors.primary }]}>Забыл пароль?</Text></Pressable> : <Pressable onPress={() => setAuthMode("signIn")} style={styles.recoverLink}><Text style={[styles.recoverText, { color: colors.primary }]}>Назад ко входу</Text></Pressable>}
          </View>
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>Твои результаты сохраняются в аккаунте</Text>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 }, scroll: { flex: 1 }, scrollContent: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  hero: { minHeight: 192, borderTopLeftRadius: 27, borderTopRightRadius: 27, padding: 18, overflow: "hidden", position: "relative" }, heroGlow: { position: "absolute", right: -47, top: -99, width: 230, height: 230, borderRadius: 120, borderWidth: 1, borderColor: "#DDF1FF15" }, brandLine: { flexDirection: "row", alignItems: "center", gap: 7 }, brandIcon: { width: 26, height: 26, borderRadius: 9, backgroundColor: "#FFFFFF18", alignItems: "center", justifyContent: "center" }, brandName: { color: "#BCD8F2", fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 1 }, heroCopy: { marginTop: 16, width: "68%", zIndex: 1 }, heroTitle: { color: "white", fontFamily: "Inter_700Bold", fontSize: 21, lineHeight: 26 }, heroSub: { color: "#C2D8EC", fontFamily: "Inter_400Regular", fontSize: 10, lineHeight: 15, marginTop: 6 }, heroMascot: { position: "absolute", right: -2, bottom: 4, width: 120, height: 135, alignItems: "center", justifyContent: "center" }, mascotHalo: { position: "absolute", width: 95, height: 95, borderRadius: 50, backgroundColor: "#D7EDFF15", borderColor: "#D7EDFF20", borderWidth: 1, bottom: 11 },
  formCard: { borderWidth: 1, borderTopWidth: 0, borderBottomLeftRadius: 27, borderBottomRightRadius: 27, padding: 19, shadowColor: "#183655", shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 }, formTitle: { fontFamily: "Inter_700Bold", fontSize: 21 }, formSubtitle: { fontFamily: "Inter_400Regular", fontSize: 10, marginTop: 4, lineHeight: 15 }, modeSwitch: { marginTop: 17, padding: 4, borderRadius: 13, flexDirection: "row" }, modeButton: { flex: 1, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 10 }, modeText: { fontFamily: "Inter_700Bold", fontSize: 10 }, fields: { gap: 11, marginTop: 17 }, fieldGroup: { gap: 5 }, fieldLabel: { fontFamily: "Inter_700Bold", fontSize: 8, letterSpacing: 0.9 }, inputShell: { minHeight: 47, borderWidth: 1, borderRadius: 13, flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 12 }, input: { flex: 1, minWidth: 0, height: 45, paddingVertical: 0, fontFamily: "Inter_400Regular", fontSize: 11 }, feedback: { flexDirection: "row", alignItems: "flex-start", gap: 7, marginTop: 11 }, successFeedback: { padding: 9, borderRadius: 11, backgroundColor: "#E9F6EF" }, feedbackText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 10, lineHeight: 15 }, submitButton: { height: 49, borderRadius: 15, paddingLeft: 15, paddingRight: 6, marginTop: 17, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, submitText: { color: "white", fontFamily: "Inter_700Bold", fontSize: 11 }, submitIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: "white", alignItems: "center", justifyContent: "center" }, recoverLink: { alignSelf: "center", paddingVertical: 12, paddingHorizontal: 8 }, recoverText: { fontFamily: "Inter_700Bold", fontSize: 10 }, footer: { textAlign: "center", fontSize: 9, paddingVertical: 12 },
});

