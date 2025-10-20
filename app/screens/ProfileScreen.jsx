import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { auth } from "../firebase/config";

export default function ProfileScreen({ navigation }) {
  const handleLogout = async () => {
    try {
      await auth.signOut();
      // Navigation will be handled by AuthNavigator automatically
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo.png")} style={styles.logo} />
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.subtitle}>Welcome to StrikeMan Boxing!</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>59</Text>
          <Text style={styles.statLabel}>Match</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>59</Text>
          <Text style={styles.statLabel}>Win</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>50</Text>
          <Text style={styles.statLabel}>Win by KO</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Lose</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Draw</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingTop: 40,
  },
  logo: {
    width: 90,
    height: 90,
    resizeMode: "cover",
    marginBottom: 10,
    borderRadius: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
    textAlign: "center",
    color: "#110f0fff",
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: "center",
    color: "#060505ff",
  },
  statsContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "90%",
    marginBottom: 10,
  },
  statItem: {
    alignItems: "center",
    width: "30%",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#b21919ff",
  },
  statLabel: {
    fontSize: 12,
    color: "#0b0b0bff",
    textAlign: "center",
    marginTop: 10,
  },
  logoutButton: {
    backgroundColor: "#119febff",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
