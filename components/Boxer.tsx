// app/components/Boxer.tsx
import React from "react";
import { View, StyleSheet, Image } from "react-native";

export default function Boxer() {
  // if you have a boxer image, put it in assets and use require("../assets/boxer.png")
  return <View style={styles.boxer} />;
}

const styles = StyleSheet.create({
  boxer: { width:120, height:160, backgroundColor:"#444", borderRadius:10, marginTop:10, marginBottom:10 }
});
