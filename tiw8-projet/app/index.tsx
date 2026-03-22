import { Colors } from "@/constants/theme";
import { useColorScheme, View } from "react-native";
import CustomButton from "@/components/button";
import CustomInput from "@/components/input";
import Title from "@/components/title";
import { useSessionStore } from "@/stores/useSessionStore";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function Index() {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;

  const [session, setSession] = useState("");
  const { setSessionStore } = useSessionStore();
  const router = useRouter();

  const handleEnter = () => {
    setSessionStore(session);
    router.push("/mylist");
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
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
