import CheckBox from "@/components/check-box";
import PageHeader from "@/components/page-header";
import { Colors } from "@/constants/theme";
import { ScrollView, useColorScheme, View } from "react-native";
import { useSessionStore } from "@/stores/useSessionStore";

export default function MyList() {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;

  const { sessionStore, clearSessionStore } = useSessionStore();

  return (
    <View
      style={{
        flex: 1,
        padding: 25,
        backgroundColor: backgroundColor,
      }}
    >
      <PageHeader title={`My List ${sessionStore?.name}`} showBack />
      <ScrollView>
        {Array.from({ length: 150 }).map((_, index) => (
          <CheckBox
            key={index}
            label={`Item ${index}`}
            initialValue={false}
            onValueChange={(v) => console.log(index, v)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
