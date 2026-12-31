import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export type MascotType = "penguin";
export type MascotMode =
  | "none"
  | "idle"
  | "wave"
  | "jump"
  | "dance"
  | "talk"
  | "fail";

interface MascotProps {
  type?: MascotType;
  size?: number;
  animated?: boolean;
  mode?: MascotMode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

const PENGUIN_IMAGE = require("@/assets/images/penguin-mascot-3d.png");
const PENGUIN_TALK_IMAGE = require("@/assets/images/penguin-mascot-talk.png");
const PENGUIN_CHEER_IMAGE = require("@/assets/images/penguin-mascot-cheer.png");

export default function Mascot({
  size = 80,
  animated = false,
  mode = "none",
  onPress,
  accessibilityLabel = "Пингвин-компаньон",
}: MascotProps) {
  const lift = useSharedValue(0);
  const turn = useSharedValue(0);
  const squeeze = useSharedValue(1);

  useEffect(() => {
    cancelAnimation(lift);
    cancelAnimation(turn);
    cancelAnimation(squeeze);
    lift.value = 0;
    turn.value = 0;
    squeeze.value = 1;

    if (mode === "wave") {
      turn.value = withSequence(
        withTiming(-2, { duration: 100 }),
        withRepeat(
          withSequence(
            withTiming(4, { duration: 150, easing: Easing.inOut(Easing.sin) }),
            withTiming(-4, { duration: 150, easing: Easing.inOut(Easing.sin) }),
          ),
          2,
          true,
        ),
        withTiming(0, { duration: 120 }),
      );
    } else if (mode === "jump") {
      lift.value = withSequence(
        withTiming(-20, { duration: 170, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 6, stiffness: 150 }),
      );
      squeeze.value = withSequence(
        withTiming(0.95, { duration: 80 }),
        withTiming(1.035, { duration: 140 }),
        withSpring(1, { damping: 9, stiffness: 160 }),
      );
    } else if (mode === "dance") {
      turn.value = withSequence(
        withRepeat(
          withSequence(
            withTiming(-8, { duration: 210, easing: Easing.inOut(Easing.sin) }),
            withTiming(8, { duration: 210, easing: Easing.inOut(Easing.sin) }),
          ),
          2,
          true,
        ),
        withTiming(0, { duration: 140 }),
      );
      lift.value = withRepeat(
        withSequence(
          withTiming(-7, { duration: 210, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 210, easing: Easing.in(Easing.quad) }),
        ),
        2,
      );
    } else if (mode === "fail") {
      turn.value = withSequence(
        withTiming(-3, { duration: 70 }),
        withTiming(3, { duration: 90 }),
        withTiming(0, { duration: 100 }),
      );
    } else if (mode === "talk") {
      lift.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 210, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 210, easing: Easing.in(Easing.quad) }),
        ),
        3,
      );
    } else if (animated && mode === "idle") {
      squeeze.value = withRepeat(
        withSequence(
          withTiming(1.018, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      );
    }

    return () => {
      cancelAnimation(lift);
      cancelAnimation(turn);
      cancelAnimation(squeeze);
    };
  }, [animated, lift, mode, squeeze, turn]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: lift.value },
      { rotate: `${turn.value}deg` },
      { scaleY: squeeze.value },
    ],
  }));

  const image =
    mode === "talk"
      ? PENGUIN_TALK_IMAGE
      : mode === "jump" || mode === "dance"
        ? PENGUIN_CHEER_IMAGE
        : PENGUIN_IMAGE;

  const character = (
    <Animated.Image
      source={image}
      resizeMode="contain"
      style={[{ width: size, height: size }, animatedStyle]}
    />
  );

  const frameStyle = [styles.frame, { width: size, height: size }];

  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={frameStyle}
    >
      {character}
    </Pressable>
  ) : (
    <View accessible={false} pointerEvents="none" style={frameStyle}>
      {character}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
});

