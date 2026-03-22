import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
}: ButtonProps) {
  const [active, setActive] = useState(false);

  const isPrimary = variant === "primary";

  return (
    <View style={styles.container}>
      {isPrimary && (
        <View
          style={[
            styles.shadow,
            disabled && styles.shadowDisabled,
          ]}
        />
      )}
      <Pressable
        disabled={disabled}
        onPressIn={() => setActive(true)}
        onPressOut={() => setActive(false)}
        onPress={onClick}
        style={[
          styles.button,
          isPrimary && styles.buttonPrimary,
          !isPrimary && styles.buttonGhost,
          active && !disabled && styles.buttonActive,
          disabled && styles.buttonDisabled,
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            disabled && styles.buttonTextDisabled,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </View>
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
    top: 6,
    left: 6,
    right: -2,
    bottom: -4,
    borderRadius: 14,
    backgroundColor: "#2c1a00",
  },
  shadowDisabled: {
    opacity: 0.3,
  },
  button: {
    position: "relative",
    width: "100%",
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#2c1a00",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonPrimary: {
    backgroundColor: "#e8a020",
  },
  buttonGhost: {
    backgroundColor: "transparent",
  },
  buttonActive: {
    transform: [{ translateX: 3 }, { translateY: 3 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#2c1a00",
  },
  buttonTextDisabled: {
    opacity: 0.8,
  },
});