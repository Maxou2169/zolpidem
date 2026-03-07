import Chevron from "@/assets/images/chevron.svg"; // path relative to file
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

type PageHeaderProps = Readonly<{
  title: string;
  showBack?: boolean;
}>;

export default function PageHeader({ title, showBack }: PageHeaderProps) {
  const router = useRouter();

  return (
    <View
      style={{
        marginTop: 10,
        height: 60,
        flexDirection: "row",
        alignItems: "center"
      }}
    >
      {showBack && (
        <Pressable onPress={() => router.back()}>
          <Chevron width={27} height={27} />
        </Pressable>
      )}

      <Text
        style={{
          fontSize: 24,
          fontWeight: "800",
          marginLeft: showBack ? 7 : 0,
        }}
      >
        {title}
      </Text>
    </View>
  );
}
