// app/components/HealthBar.tsx
import React from "react";
import { View, StyleSheet, Text } from "react-native";

type Props = { health: number };

export default function HealthBar({ health }: Props) {
  const safe = Math.max(0, Math.min(100, health));
  const color = safe > 60 ? "green" : safe > 30 ? "orange" : "red";

  return (
    <View style={styles.wrapper}>
      <View style={styles.barBackground}>
        <View style={[styles.fill, { width: `${safe}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.text}>{safe}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:{ alignItems:"center", marginBottom:20 },
  barBackground:{ width:220, height:16, backgroundColor:"#e0e0e0", borderRadius:8, overflow:"hidden" },
  fill:{ height:"100%", borderRadius:8 },
  text:{ marginTop:8 }
});
