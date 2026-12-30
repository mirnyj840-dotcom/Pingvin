import React from "react";
import { Image, StyleSheet, View } from "react-native";

export type MascotType = "penguin";
export type MascotMode = "none" | "idle" | "dance" | "fail";

interface MascotProps {
  type?: MascotType;
  size?: number;
  animated?: boolean;
  mode?: MascotMode;
}

const PENGUIN_IMAGE = require("@/assets/images/penguin-mascot-3d.png");

export default function Mascot({ size = 80 }: MascotProps) {
  const imageHeight = size * 1.4;

  return (
    <View
      accessible={false}
      pointerEvents="none"
      style={[styles.frame, { width: size, height: imageHeight }]}
    >
      <Image
        source={PENGUIN_IMAGE}
        resizeMode="contain"
        style={{ width: size, height: imageHeight }}
      />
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
