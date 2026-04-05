// components/techno-selector.tsx
import { Colors, TextStyles } from "@/constants/theme";
import { CollabTechno } from "@/models/shoppingItem";
import { StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";

interface TechnoSelectorProps {
  value: CollabTechno;
  onChange: (techno: CollabTechno) => void;
}

const OPTIONS: { label: string; value: CollabTechno }[] = [
  { label: "WebSocket", value: "websocket" },
  { label: "WebRTC", value: "webrtc" },
];

export default function TechnoSelector({ value, onChange }: Readonly<TechnoSelectorProps>) {
  const colorScheme = useColorScheme() ?? "light";
  const textColor = Colors[colorScheme].text;
  const backgroundColor = Colors[colorScheme].background;

  return (
    <View style={styles.container}>
      {OPTIONS.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[
            styles.option,
            { borderColor: textColor },
            value === opt.value && { backgroundColor: textColor },
          ]}
          onPress={() => onChange(opt.value)}
        >
          <Text
            style={[
              TextStyles.body,
              { color: value === opt.value ? backgroundColor : textColor },
            ]}
          >
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  option: {
    flex: 1,
    height: 44,
    borderWidth: 1.5,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});