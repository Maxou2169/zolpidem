import { Colors, TextStyles } from "@/constants/theme";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme } from "react-native";
import { SquircleView } from "react-native-figma-squircle";

interface ButtonProps {
  label: string;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  onClick?: () => void;
}

export default function CustomButton({
  label,
  variant = "primary",
  disabled = false,
  onClick,
}: Readonly<ButtonProps>) {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;
  const textDisabled = Colors[colorScheme].textDisabled;
  const primary = Colors[colorScheme].primary;

  const borderRadius = 10;

  const [active, setActive] = useState(false);

  const isPrimary = variant === "primary";

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => setActive(true)}
      onPressOut={() => setActive(false)}
      onPress={onClick}
      style={styles.container}
    >
      {isPrimary && !disabled && (
        <SquircleView
          style={styles.shadow}
          squircleParams={{
            cornerSmoothing: 1,
            cornerRadius: borderRadius,
            fillColor: textColor,
          }}
        />
      )}
      <SquircleView
        style={[
          styles.button,
          !active && !disabled && styles.buttonInactive,
          disabled && styles.buttonDisabled,
        ]}
        squircleParams={{
          cornerSmoothing: 1,
          cornerRadius: borderRadius,
          fillColor: isPrimary ? primary : backgroundColor,
          strokeWidth: 2,
          strokeColor: textColor,
        }}
      >
        <Text
          style={[
            TextStyles.large,
            { color: disabled ? textDisabled : textColor },
          ]}
        >
          {label}
        </Text>
      </SquircleView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    position: "relative",
    marginTop: 16,
  },
  shadow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  shadowDisabled: {
    opacity: 0.3,
  },
  button: {
    position: "relative",
    width: "100%",
    height: 54,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonInactive: {
    transform: [{ translateX: -6 }, { translateY: -6 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});
