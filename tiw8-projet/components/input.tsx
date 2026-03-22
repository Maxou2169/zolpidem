import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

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
}: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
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
        style={[
          styles.input,
          focused && styles.inputFocused,
        ]}
        placeholderTextColor="#2c1a0080"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 6,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: "#2c1a00",
  },
  input: {
    width: "100%",
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#2c1a00",
    backgroundColor: "transparent",
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#2c1a00",
    fontFamily: "inherit",
  },
  inputFocused: {
    borderColor: "#2c1a00",
    shadowColor: "rgba(44,26,0,0.08)",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
});