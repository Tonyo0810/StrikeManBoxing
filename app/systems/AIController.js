export const simpleAIMove = (opponent, player) => {
  const speed = 0.01;
  if (!opponent || !player) return;
  if (opponent.position.x > player.position.x) {
    opponent.position.x -= speed;
  } else {
    opponent.position.x += speed;
  }
};
