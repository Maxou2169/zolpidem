import CustomButton from "@/components/button";
import CustomInput from "@/components/input";
import TechnoSelector from "@/components/techno-selector";
import Title from "@/components/title";
import { Colors } from "@/constants/theme";
import { CollabTechno } from "@/models/shoppingItem";
import { useSessionStore } from "@/stores/useSessionStore";
import { useShoppingListStore } from "@/stores/useShoppingListStore";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, useColorScheme, View } from "react-native";

export default function Index() {

  const [techno, setTechno] = useState<CollabTechno>("webrtc");
  const connect = useShoppingListStore((s) => s.connect);

  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;


  const [session, setSession] = useState("");
  const { setSessionStore } = useSessionStore();
  const router = useRouter();

  const handleEnter = () => {
    setSessionStore(session);
    connect(session.trim(), techno);
    router.push("/mylist");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
        }}
      >
        <Title text="zolpidem" />
        <TechnoSelector value={techno} onChange={setTechno} />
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
    </KeyboardAvoidingView>
  );
}
