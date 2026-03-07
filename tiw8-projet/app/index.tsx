import { Link } from "expo-router";
import { Button, Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
      }}
    >
      <Text>zolpidem</Text>
      <Link href="/mylist" asChild>
        <Button title="Enter"/>
      </Link>
    </View>
  );
}
