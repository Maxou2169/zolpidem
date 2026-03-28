import { Colors, TextStyles } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

interface AddItemInputProps {
  onAdd: (label: string) => void;
}

export default function AddItemInput({ onAdd }: Readonly<AddItemInputProps>) {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;
  const textDisabled = Colors[colorScheme].textDisabled;

  const [label, setLabel] = useState("");

  const handleAdd = () => {
    const trimmed = label.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setLabel("");
  };

  return (
    <View style={[styles.row, { borderColor: textDisabled }]}>
      <TextInput
        style={[TextStyles.body, styles.input, { color: textColor }]}
        placeholder="Ajouter un article..."
        placeholderTextColor={textDisabled}
        value={label}
        onChangeText={setLabel}
        onSubmitEditing={handleAdd}
        returnKeyType="done"
      />
      <TouchableOpacity
        onPress={handleAdd}
        style={[styles.button, { backgroundColor: textColor }]}
        disabled={!label.trim()}
      >
        <Ionicons name="add" size={22} color={backgroundColor} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    marginBottom: 16,
    paddingLeft: 14,
    overflow: "hidden",
  },
  input: {
    flex: 1,
    height: 48,
  },
  button: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
});