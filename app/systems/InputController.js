import { PanResponder } from "react-native";

export const getInputResponder = (player) => {
  return PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      player.position.x += gesture.dx * 0.001;
      player.position.z += gesture.dy * 0.001;
    },
  });
};
