import CheckBox from "@/components/check-box";
import PageHeader from "@/components/page-header";
import { ScrollView, View } from "react-native";

export default function MyList() {
  return (
    <View
      style={{
        flex: 1,
        padding: 25,
        backgroundColor: "white",
      }}
    >
      <PageHeader title="My List" showBack />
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
