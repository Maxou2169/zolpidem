import { Colors, TextStyles } from "@/constants/theme";
import { Link } from "expo-router";
import { Button, Text, useColorScheme, View } from "react-native";

export default function Index() {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;
  
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: backgroundColor,
        gap: 50
      }}
    >
      <Text style={[
        TextStyles.title1,
        {
          color: textColor
        }
      ]}>zolpidem</Text>
      <Link href="/mylist" asChild>
        <Button title="Enter"/>
      </Link>
    </View>
  );
}
