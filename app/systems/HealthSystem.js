export class HealthSystem {
  constructor(maxHealth = 100) {
    this.health = maxHealth;
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    return this.health;
  }

  isDead() {
    return this.health <= 0;
  }
}
