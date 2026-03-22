import React from "react";
import { StyleSheet, Text } from "react-native";

type TitleProps = {
    text: string;
  };

  export default function Title({ text }: TitleProps) {
    return (
      <Text style={styles.title}>
        {text}
      </Text>
    );
  }

const styles = StyleSheet.create({
  title: {
    fontSize: 36,
    fontWeight: "700",
    fontStyle: "italic",
    color: "#2c1a00",
    marginBottom: 56,
    letterSpacing: -0.3,
  },
});