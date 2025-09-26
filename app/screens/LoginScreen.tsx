import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet, Image } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config"; // make sure this path is correct

export default function LoadingScreen({ navigation }: any) {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // ✅ User is signed in → go Home
        navigation.replace("Home");
      } else {
        // ❌ No user → go Login
        navigation.replace("Login");
      }
    });

    return unsubscribe; // cleanup listener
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
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    marginBottom: 20,
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#e63946",
  },
});
