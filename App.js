import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import AuthNavigator from "./app/navigation/AuthNavigator"; // adjust path

export default function App() {
  return (
    <NavigationContainer>
      <AuthNavigator />  {/* or MainNavigator depending on login */}
    </NavigationContainer>
  );
}
