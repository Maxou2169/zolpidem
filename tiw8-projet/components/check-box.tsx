import Check from "@/assets/images/check.svg";
import { Colors, TextStyles } from "@/constants/theme";
import React, { useState } from "react";
import { Pressable, TextInput, View, useColorScheme } from "react-native";
import { SquircleView } from "react-native-figma-squircle";

type CheckBoxProps = Readonly<{
  id: string;
  label: string;
  initialValue?: boolean;
  onValueChange?: (value: boolean) => void;
  onLabelChange?: (label: string) => void;
}>;

export default function CheckBox({
  label,
  initialValue = false,
  onValueChange,
  onLabelChange,
}: CheckBoxProps) {
  const [checked, setChecked] = useState(initialValue);

  function toggle() {
    const newValue = !checked;
    setChecked(newValue);
    onValueChange?.(newValue);
  }

  const colorScheme = useColorScheme() ?? "light";
  const textColor = Colors[colorScheme].text;
  const size = 24;
  const translation = 1.5;
  const borderRadius = 5;
  const checkSize = 16;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Pressable onPress={toggle}>
        <View
          style={{
            width: size,
            height: size,
            position: "relative",
          }}
        >
          {/* Shadow layer, only visible when unchecked */}
          {!checked && (
            <SquircleView
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: size,
                height: size,
                transform: [
                  { translateX: translation },
                  { translateY: translation },
                ],
              }}
              squircleParams={{
                cornerSmoothing: 1,
                cornerRadius: borderRadius,
                fillColor: textColor,
              }}
            />
          )}

          {/* Checkbox */}
          <SquircleView
            style={{
              width: size,
              height: size,
            }}
            squircleParams={{
              cornerSmoothing: 1,
              cornerRadius: borderRadius,
              fillColor: checked ? "#F9F5EF" : "#D9D2C3",
              strokeWidth: 2,
              strokeColor: textColor,
            }}
          />

          {/* Check icon */}
          {checked && (
            <Check
              width={checkSize}
              height={checkSize}
              color={textColor}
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
      </Pressable>

      <TextInput
        style={[
          TextStyles.body,
          {
            width: "100%",
            textDecorationLine: checked ? "line-through" : "none",
            fontSize: checkSize,
            color: textColor,
            fontWeight: "400",
          },
        ]}
        value={label}
        onChangeText={onLabelChange}
      />
    </View>
  );
}
