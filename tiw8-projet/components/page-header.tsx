import Chevron from "@/assets/images/chevron.svg"; // path relative to file
import { Colors, TextStyles } from "@/constants/theme";
import { useRouter } from "expo-router";
import { Pressable, Text, useColorScheme, View } from "react-native";

type PageHeaderProps = Readonly<{
  title: string;
  showBack?: boolean;
}>;

export default function PageHeader({ title, showBack }: PageHeaderProps) {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const textColor = Colors[colorScheme].text;

  return (
    <View
      style={{
        marginTop: 10,
        height: 60,
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
      }}
    >
      {showBack && (
        <Pressable onPress={() => router.back()}>
          <Chevron width={27} height={27} color={textColor} />
        </Pressable>
      )}

      <Text
        style={[
          TextStyles.title2,
          {
            color: textColor,
          },
        ]}
      >
        {title}
      </Text>
    </View>
  );
}
