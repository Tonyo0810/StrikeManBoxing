// app/screens/GameScreen.tsx
import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";

export default function GameScreen({ navigation }: { navigation: any }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to StrikeMan Boxing!</Text>
      <Button
        title="Log Out"
        onPress={() => navigation.replace("Login")} // Log out by replacing the stack with the login screen
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff", // added background color for consistency
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
});
