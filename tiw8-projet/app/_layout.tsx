import { Platform } from "react-native";
import "../polyfills";

if (Platform.OS !== "web") {
  const { registerGlobals } = require("react-native-webrtc");
}

import { useFonts } from "expo-font";
import { Stack } from "expo-router";

import {
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
} from "@expo-google-fonts/fredoka";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    FredokaRegular: Fredoka_400Regular,
    FredokaMedium: Fredoka_500Medium,
    FredokaSemiBold: Fredoka_600SemiBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="mylist" />
    </Stack>
  );
}
