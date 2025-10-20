import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, Modal } from "react-native";
import { auth } from "../firebase/config";

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSavePasswordModal, setShowSavePasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    try {
      await auth.createUserWithEmailAndPassword(email, password);
      // Show password save prompt automatically after successful signup
      setTimeout(() => {
        setShowSavePasswordModal(true);
      }, 500); // Small delay to ensure smooth transition
    } catch (error) {
      Alert.alert("Signup Failed", error.message);
    }
  };

  const handleSavePassword = () => {
    // Here you could implement actual password saving logic
    // For now, we'll just close the modal and navigate
    setShowSavePasswordModal(false);
    // Navigation will be handled by AuthNavigator automatically
  };

  const handleNeverSave = () => {
    setShowSavePasswordModal(false);
    // Navigation will be handled by AuthNavigator automatically
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Signup</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Create Account</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Back to Login</Text>
      </TouchableOpacity>

      {/* Save Password Modal - Top Right Dropdown Style */}
      <Modal
        visible={showSavePasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSavePasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.savePasswordModal}>
            {/* Caret/Arrow pointing up */}
            <View style={styles.caretContainer}>
              <Text style={styles.caretText}>^</Text>
            </View>
            
            {/* Username display */}
            <View style={styles.usernameRow}>
              <Text style={styles.usernameText}>{email}</Text>
            </View>
            
            {/* Password dots */}
            <View style={styles.passwordRow}>
              <Text style={styles.passwordDots}>•••••</Text>
            </View>
            
            {/* Google verification text */}
            <View style={styles.googleRow}>
              <Text style={styles.googleText}>G</Text>
              <Text style={styles.verifyText}>To use the passwords and more saved in your Google Account, verify it's you</Text>
            </View>
            
            {/* Manage passwords link */}
            <TouchableOpacity style={styles.managePasswordsRow} onPress={handleSavePassword}>
              <Text style={styles.keyIcon}>🔑</Text>
              <Text style={styles.managePasswordsText}>Manage passwords...</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",   // ✅ Center content
    backgroundColor: "#fff",
    paddingHorizontal: 0,
  },
  logo: {
    width: 90,              // ✅ Match login
    height: 90,
    alignSelf: 'center',
    marginBottom: 10,
    borderRadius: 45,
  },
  title: {
    fontSize: 22,           // ✅ Match login
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    width: 300,             // ✅ Same width as login
    borderWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 14,
  },
  button: {
    width: 300,             // ✅ Match input
    backgroundColor: "#0ea5a4",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  link: {
    color: "#1d4ed8",
    marginTop: 12,
    textAlign: "center",
    fontSize: 14,
  },

  // ✅ Keep your modal styles untouched
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    paddingRight: 30,
  },
  savePasswordModal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    width: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#0f0f0fff',
  },
  caretContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  caretText: {
    fontSize: 16,
    color: '#1b1919ff',
    fontWeight: 'bold',
  },
  usernameRow: {
    marginBottom: 4,
  },
  usernameText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  passwordRow: {
    marginBottom: 8,
  },
  passwordDots: {
    fontSize: 16,
    color: '#333',
    letterSpacing: 2,
  },
  googleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#131212ff',
  },
  googleText: {
    fontSize: 12,
    color: '#4285f4',
    fontWeight: 'bold',
    marginRight: 6,
    marginTop: 1,
  },
  verifyText: {
    fontSize: 11,
    color: '#110f0fff',
    flex: 1,
    lineHeight: 14,
  },
  managePasswordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  keyIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  managePasswordsText: {
    fontSize: 12,
    color: '#0e0d0dff',
    textDecorationLine: 'underline',
  },
});
