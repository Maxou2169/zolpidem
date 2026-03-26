import CustomButton from "@/components/button";
import CustomInput from "@/components/input";
import Title from "@/components/title";
import { Colors } from "@/constants/theme";
import { useSessionStore } from "@/stores/useSessionStore";
import { useShoppingListStore } from "@/stores/useShoppingListStore";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useColorScheme, View } from "react-native";

export default function Index() {

  const connect = useShoppingListStore((s) => s.connect);

  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;


  const [session, setSession] = useState("");
  const { setSessionStore } = useSessionStore();
  const router = useRouter();

  const handleEnter = () => {
    setSessionStore(session);
    connect(session.trim());
    router.push("/mylist");
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
        backgroundColor: backgroundColor
      }}
    >
      <Title text="zolpidem" />
      <CustomInput
        placeholder="Session name"
        value={session}
        onChange={setSession}
      />
      <CustomButton
        label="Enter"
        disabled={!session.trim()}
        onClick={handleEnter}
      />
    </View>
  );
}
