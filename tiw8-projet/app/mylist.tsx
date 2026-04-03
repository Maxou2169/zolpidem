import AddItemInput from "@/components/addItem-input";
import CheckBox from "@/components/check-box";
import DeleteItemButton from "@/components/deleteItem-button";
import PageHeader from "@/components/page-header";
import { Colors } from "@/constants/theme";
import { ShoppingItem } from "@/models/shoppingItem";
import { useSessionStore } from "@/stores/useSessionStore";
import { useShoppingListStore } from "@/stores/useShoppingListStore";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, useColorScheme, View } from "react-native";

export default function MyList() {
  const colorScheme = useColorScheme() ?? "light";
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;

  const { sessionStore } = useSessionStore();
  const { items, toggleItem, updateLabel, addItem, removeItem } = useShoppingListStore();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 3500);
    return () => clearTimeout(timeout);
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={textColor} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1, padding: 25 }}>
        <PageHeader title={`My List ${sessionStore?.name}`} showBack />
        {loading && <ActivityIndicator size="large" color={textColor} />}
        {!loading && (
          <ScrollView
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            {items.map((item: ShoppingItem) => (
              <View
                key={item.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <CheckBox
                  id={item.id}
                  label={item.label}
                  checked={item.checked}
                  onValueChange={() => toggleItem(item.id)}
                  onLabelChange={(label: string) => updateLabel(item.id, label)}
                />
                <DeleteItemButton onDelete={() => removeItem(item.id)} />
              </View>
            ))}
          </ScrollView>
        )}
        <AddItemInput onAdd={addItem} />
      </View>
    </KeyboardAvoidingView>
  );
}