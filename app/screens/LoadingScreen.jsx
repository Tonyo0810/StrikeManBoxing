import React from "react";
import { View, Text, ActivityIndicator, StyleSheet, Image } from "react-native";

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo.png")} style={styles.logo} />
      <Text style={styles.text}>StrikeMan Boxing</Text>
      <ActivityIndicator size="large" color="#e63946" style={{ marginTop: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: "cover",
    marginBottom: 20,
    borderRadius: 60,
    overflow: 'hidden',
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#e63946",
  },
});
