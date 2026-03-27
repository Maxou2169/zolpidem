import { Colors, Fonts } from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, useColorScheme } from "react-native";

type TitleProps = {
    text: string;
  };

  export default function Title({ text }: Readonly<TitleProps>) {
    const colorScheme = useColorScheme() ?? "light";
    const textColor = Colors[colorScheme].text;
    
    return (
      <Text style={[
        {color: textColor},
        styles.title]
        }>
        {text}
      </Text>
    );
  }

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts?.semiBold,
    fontSize: 42,
    marginBottom: 75,
    letterSpacing: -0.3,
  },
});