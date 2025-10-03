import React from "react";
import { View, ImageBackground, StyleSheet } from "react-native";

export default function ImageBackgroundComponent({ children, style }) {
  return (
    <ImageBackground 
      source={require("../assets/background.png")} 
      style={[styles.background, style]}
      resizeMode="cover"
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
});
