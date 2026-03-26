import CheckBox from "@/components/check-box";
import PageHeader from "@/components/page-header";
import { Colors } from "@/constants/theme";
import { ShoppingItem } from "@/models/shoppingItem";
import { useSessionStore } from "@/stores/useSessionStore";
import { useShoppingListStore } from "@/stores/useShoppingListStore";
import { ScrollView, useColorScheme, View } from "react-native";

export default function MyList() {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;

  const { sessionStore } = useSessionStore();
  const { items, toggleItem, updateLabel } = useShoppingListStore();

  return (
    <View style={{ flex: 1, padding: 25, backgroundColor }}>
      <PageHeader title={`My List ${sessionStore?.name}`} showBack />
      <ScrollView>
        {items.map((item : ShoppingItem) => (
          <CheckBox
            key={item.id}
            id={item.id}
            label={item.label}
            checked={item.checked}
            onValueChange={() => toggleItem(item.id)}
            onLabelChange={(label: string) => updateLabel(item.id, label)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
