import Check from "@/assets/images/check.svg";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";

type CheckBoxProps = Readonly<{
  label: string;
  initialValue?: boolean;
  onValueChange?: (value: boolean) => void;
}>;

export default function CheckBox({
  label,
  initialValue = false,
  onValueChange,
}: CheckBoxProps) {
  const [checked, setChecked] = useState(initialValue);

  function toggle() {
    const newValue = !checked;
    setChecked(newValue);
    onValueChange?.(newValue);
  }

  const size = 20;
  const translation = 2;
  const borderRadius = 5;
  const checkSize = 16;

  return (
    <Pressable
      onPress={toggle}
      style={{ flexDirection: "row", paddingVertical: 7, alignItems: "center", gap: 10}}
    >
      <View
        style={{
          width: size,
          height: size,
          position: "relative",
        }}
      >
        {/* Shadow layer, only visible when unchecked */}
        {!checked && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: size,
              height: size,
              borderRadius: borderRadius,
              backgroundColor: "black",
              transform: [{ translateX: translation }, { translateY: translation }],
            }}
          />
        )}

        {/* Checkbox */}
        <View
          style={{
            width: size,
            height: size,
            borderWidth: 2,
            borderColor: "black",
            borderRadius: borderRadius,
            backgroundColor: checked ? "#F9F5EF" : "#D9D2C3",
          }}
        />

        {/* Check icon */}
        {checked && (
          <Check
            width={checkSize}
            height={checkSize}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: [
                { translateX: -(checkSize / 2) },
                { translateY: -(checkSize / 2) },
              ],
            }}
          />
        )}
      </View>

      <Text
        style={{
          textDecorationLine: checked ? "line-through" : "none",
          fontSize: checkSize,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}