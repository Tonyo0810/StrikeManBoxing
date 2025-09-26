// app/screens/LoadingScreen.tsx
import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet, Image } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";

export default function LoadingScreen({ navigation }: any) {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigation.replace("Home"); // ✅ logged in → go Home
      } else {
        navigation.replace("Login"); // ❌ not logged in → go Login
      }
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo.png")} style={styles.logo} />
      <Text style={styles.text}>StrikeMan Boxing</Text>
      <ActivityIndicator size="large" color="#e63946" style={{ marginTop: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  logo: { width: 120, height: 120, resizeMode: "contain", marginBottom: 20 },
  text: { fontSize: 24, fontWeight: "bold", color: "#e63946" },
});
