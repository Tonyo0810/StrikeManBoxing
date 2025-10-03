// app/navigation/AuthNavigator.tsx
import React, { useEffect, useState } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { auth } from "../firebase/config";

// ✅ Screens
import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import HomeScreen from "../screens/HomeScreen";
import GameScreen from "../screens/GameScreen";
import BoxingGameScreen from "../screens/BoxingGameScreen";
import TwoPlayerBoxingScreen from "../screens/TwoPlayerBoxingScreen";
import ProfileScreen from "../screens/ProfileScreen";
import LoadingScreen from "../screens/LoadingScreen";

const Stack = createStackNavigator();

export default function AuthNavigator() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <LoadingScreen />; // shows loading screen while checking auth
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
          <Stack.Screen name="BoxingGame" component={BoxingGameScreen} />
          <Stack.Screen name="TwoPlayerBoxing" component={TwoPlayerBoxingScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
