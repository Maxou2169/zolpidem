import { useSessionStore } from "@/stores/useSessionStore";
import { Text, View } from "react-native";

export default function MyList() {
  const { sessionStore, clearSessionStore } = useSessionStore();
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>My List ({sessionStore?.name})</Text>
    </View>
  );
}
