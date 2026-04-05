import { Colors, TextStyles } from "@/constants/theme";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View, useColorScheme } from "react-native";
import { SquircleView } from "react-native-figma-squircle";

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function CustomInput({
  label,
  placeholder,
  value,
  onChange,
  onFocus,
  onBlur,
}: Readonly<InputProps>) {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;
  const textDisabled = Colors[colorScheme].textDisabled;

  const [focused, setFocused] = useState(false);

  const borderRadius = 10;

  const squircleParams = {
    cornerSmoothing: 1,
    cornerRadius: borderRadius,
    fillColor: backgroundColor,
    strokeWidth: 2,
    strokeColor: textColor,
  };

  const input = (
    <>
      {label && <Text style={TextStyles.small}>{label}</Text>}
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChange}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        style={[TextStyles.body, styles.input]}
        placeholderTextColor={textDisabled}
      />
    </>
  );

  if (Platform.OS === "web") {
    return (
      <View
        style={[
          styles.container,
          {
            borderRadius,
            borderWidth: 2,
            borderColor: textColor,
            backgroundColor,
          },
        ]}
      >
        {input}
      </View>
    );
  }

  return (
    <SquircleView style={styles.container} squircleParams={squircleParams}>
      {input}
    </SquircleView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 6,
    marginBottom: 16,
  },
  input: {
    width: "100%",
    height: 54,
    paddingHorizontal: 18,
  },
});