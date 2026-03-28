import TrashSvg from "@/assets/images/trash.svg";
import { StyleSheet, TouchableOpacity } from "react-native";

interface DeleteItemButtonProps {
  onDelete: () => void;
}

export default function DeleteItemButton({ onDelete }: Readonly<DeleteItemButtonProps>) {
  return (
    <TouchableOpacity
      onPress={onDelete}
      style={styles.button}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <TrashSvg width={18} height={18} fill="tomato" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 8,
  },
});