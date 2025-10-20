import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions, Image } from "react-native";
import { auth } from "../firebase/config";
import ImageBackgroundComponent from "./ImageBackground";
import soundManager from "../utils/soundManager";

const { width, height } = Dimensions.get('window');

export default function BoxingGameScreen({ navigation }) {
  const [gameState, setGameState] = useState('menu'); // menu, playing, paused, gameOver
  const [score, setScore] = useState(0);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [opponentHealth, setOpponentHealth] = useState(100);
  const [timeLeft, setTimeLeft] = useState(60);
  const [combo, setCombo] = useState(0);
  const [gameTimer, setGameTimer] = useState(null);
  const [punchType, setPunchType] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [opponentAction, setOpponentAction] = useState('');
  const [opponentStance, setOpponentStance] = useState('ready');
  const [playerStance, setPlayerStance] = useState('ready');
  const [opponentReaction, setOpponentReaction] = useState('');
  const [opponentAI, setOpponentAI] = useState(null);

  // Game controls
  const handleKeyPress = useCallback((event) => {
    if (gameState !== 'playing') return;

    const key = event.key.toLowerCase();
    
    switch (key) {
      case 'a':
        performPunch('jab');
        break;
      case 's':
        performPunch('hook');
        break;
      case 'd':
        performPunch('uppercut');
        break;
      case 'w':
        performDodge('up');
        break;
      case 'x':
        performDodge('down');
        break;
      case ' ':
        performBlock();
        break;
      case 'p':
        pauseGame();
        break;
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'playing') {
      window.addEventListener('keydown', handleKeyPress);
      return () => window.removeEventListener('keydown', handleKeyPress);
    }
  }, [gameState, handleKeyPress]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setPlayerHealth(100);
    setOpponentHealth(100);
    setTimeLeft(60);
    setCombo(0);
    setOpponentStance('ready');
    setPlayerStance('ready');
    setOpponentAction('');
    setOpponentReaction('');
    
    // Play game start sound
    soundManager.playGameStart();
    
    // Start game timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setGameTimer(timer);
    
    // Start health regeneration
    const healthRegen = setInterval(() => {
      setPlayerHealth(prev => Math.min(100, prev + 1));
      setOpponentHealth(prev => Math.min(100, prev + 1));
    }, 2000); // Regenerate 1 health every 2 seconds
    
    // Start opponent AI
    startOpponentAI();
  };

  const pauseGame = () => {
    setGameState('paused');
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
  };

  const resumeGame = () => {
    setGameState('playing');
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setGameTimer(timer);
  };

  const endGame = () => {
    setGameState('gameOver');
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    soundManager.playGameOver();
  };

  const performPunch = (type) => {
    if (gameState !== 'playing') return;
    
    setPunchType(type);
    setPlayerStance('punching');
    setTimeout(() => {
      setPunchType('');
      setPlayerStance('ready');
    }, 500);
    
    // Play punch sound
    soundManager.playPunch();
    
    // Opponent reaction to being hit
    setOpponentReaction('hit');
    setTimeout(() => setOpponentReaction(''), 400);
    
    const damage = Math.floor(Math.random() * 3) + 2; // Reduced from 10-25 to 2-5
    setOpponentHealth(prev => {
      const newHealth = Math.max(0, prev - damage);
      if (newHealth <= 0) {
        setOpponentStance('knocked_out');
        soundManager.playGameOver();
        endGame();
        return 0;
      }
      return newHealth;
    });
    
    setScore(prev => prev + damage);
    setCombo(prev => {
      const newCombo = prev + 1;
      if (newCombo > 1) {
        soundManager.playCombo();
      }
      return newCombo;
    });
    
    // Reset combo after 2 seconds
    setTimeout(() => setCombo(0), 2000);
  };

  const performDodge = (direction) => {
    if (gameState !== 'playing') return;
    
    setPlayerStance(`dodging_${direction}`);
    setTimeout(() => setPlayerStance('ready'), 300);
    
    // Opponent reaction to dodge
    setOpponentReaction('miss');
    setTimeout(() => setOpponentReaction(''), 300);
    
    console.log(`Dodging ${direction}`);
  };

  const performBlock = () => {
    if (gameState !== 'playing') return;
    
    setPlayerStance('blocking');
    setTimeout(() => setPlayerStance('ready'), 400);
    
    // Opponent reaction to block
    setOpponentReaction('blocked');
    setTimeout(() => setOpponentReaction(''), 300);
    
    console.log('Blocking');
  };

  // Opponent AI functions
  const startOpponentAI = () => {
    const aiInterval = setInterval(() => {
      if (gameState !== 'playing') {
        clearInterval(aiInterval);
        return;
      }
      
      // Random opponent actions
      const actions = ['jab', 'hook', 'uppercut', 'dodge_up', 'dodge_down', 'block'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      
      setOpponentAction(randomAction);
      setOpponentStance(randomAction);
      
      // Opponent attacks player
      if (['jab', 'hook', 'uppercut'].includes(randomAction)) {
        attackPlayer(randomAction);
      }
      
      setTimeout(() => {
        setOpponentAction('');
        setOpponentStance('ready');
      }, 500);
      
    }, 2000 + Math.random() * 2000); // Random interval between 2-4 seconds
    
    setOpponentAI(aiInterval);
  };

  const attackPlayer = (attackType) => {
    // Check if player is blocking or dodging
    if (playerStance === 'blocking') {
      setOpponentReaction('blocked');
      soundManager.playMiss();
      return;
    }
    
    if (playerStance.includes('dodging')) {
      setOpponentReaction('miss');
      soundManager.playMiss();
      return;
    }
    
    // Player gets hit
    setOpponentReaction('hit_player');
    soundManager.playHit();
    
    const damage = Math.floor(Math.random() * 2) + 1; // Reduced from 5-15 to 1-3
    setPlayerHealth(prev => {
      const newHealth = Math.max(0, prev - damage);
      if (newHealth <= 0) {
        setPlayerStance('knocked_out');
        endGame();
        return 0;
      }
      return newHealth;
    });
    
    setTimeout(() => setOpponentReaction(''), 400);
  };

  const resetGame = () => {
    setGameState('menu');
    setScore(0);
    setPlayerHealth(100);
    setOpponentHealth(100);
    setTimeLeft(60);
    setCombo(0);
    setPunchType('');
    setOpponentAction('');
    setOpponentStance('ready');
    setPlayerStance('ready');
    setOpponentReaction('');
    
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
    
    if (opponentAI) {
      clearInterval(opponentAI);
      setOpponentAI(null);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Boxer image functions
  const getPlayerBoxerImage = () => {
    switch (playerStance) {
      case 'punching':
        return { uri: 'https://i.imgur.com/8KjLmN2.png' }; // Punching boxer
      case 'blocking':
        return { uri: 'https://i.imgur.com/9LmKjN3.png' }; // Blocking boxer
      case 'dodging_up':
        return { uri: 'https://i.imgur.com/7JmKlN4.png' }; // Dodging up boxer
      case 'dodging_down':
        return { uri: 'https://i.imgur.com/6ImKjN5.png' }; // Dodging down boxer
      case 'knocked_out':
        return { uri: 'https://i.imgur.com/5HmKjN6.png' }; // Knocked out boxer
      default:
        return { uri: 'https://i.imgur.com/4GmKjN7.png' }; // Ready stance boxer
    }
  };

  const getOpponentBoxerImage = () => {
    switch (opponentStance) {
      case 'jab':
      case 'hook':
      case 'uppercut':
        return { uri: 'https://i.imgur.com/3FmKjN8.png' }; // Opponent punching
      case 'block':
        return { uri: 'https://i.imgur.com/2EmKjN9.png' }; // Opponent blocking
      case 'dodge_up':
        return { uri: 'https://i.imgur.com/1DmKjN0.png' }; // Opponent dodging up
      case 'dodge_down':
        return { uri: 'https://i.imgur.com/0CmKjN1.png' }; // Opponent dodging down
      case 'knocked_out':
        return { uri: 'https://i.imgur.com/9BmKjN2.png' }; // Opponent knocked out
      default:
        return { uri: 'https://i.imgur.com/8AmKjN3.png' }; // Opponent ready stance
    }
  };

  // Stance style functions
  const getPlayerStanceStyle = () => {
    switch (playerStance) {
      case 'punching':
        return styles.punchingStance;
      case 'blocking':
        return styles.blockingStance;
      case 'dodging_up':
        return styles.dodgingUpStance;
      case 'dodging_down':
        return styles.dodgingDownStance;
      case 'knocked_out':
        return styles.knockedOutStance;
      default:
        return styles.readyStance;
    }
  };

  const getOpponentStanceStyle = () => {
    switch (opponentStance) {
      case 'jab':
      case 'hook':
      case 'uppercut':
        return styles.opponentPunchingStance;
      case 'block':
        return styles.opponentBlockingStance;
      case 'dodge_up':
        return styles.opponentDodgingUpStance;
      case 'dodge_down':
        return styles.opponentDodgingDownStance;
      case 'knocked_out':
        return styles.opponentKnockedOutStance;
      default:
        return styles.opponentReadyStance;
    }
  };

  const renderMenu = () => (
    <View style={styles.menuContainer}>
      <Text style={styles.gameTitle}>🥊 StrikeMan Boxing 🥊</Text>
      <Text style={styles.gameSubtitle}>Ready to Fight?</Text>
      
      <View style={styles.controlsInfo}>
        <Text style={styles.controlsTitle}>Controls:</Text>
        <Text style={styles.controlText}>A - Jab</Text>
        <Text style={styles.controlText}>S - Hook</Text>
        <Text style={styles.controlText}>D - Uppercut</Text>
        <Text style={styles.controlText}>W - Dodge Up</Text>
        <Text style={styles.controlText}>X - Dodge Down</Text>
        <Text style={styles.controlText}>SPACE - Block</Text>
        <Text style={styles.controlText}>P - Pause</Text>
      </View>
      
      <TouchableOpacity style={styles.startButton} onPress={startGame}>
        <Text style={styles.buttonText}>START FIGHT!</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
        <Text style={styles.buttonText}>Profile</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.soundButton} 
        onPress={() => {
          const enabled = soundManager.toggleSound();
          setSoundEnabled(enabled);
        }}
      >
        <Text style={styles.buttonText}>
          {soundEnabled ? '🔊 Sound ON' : '🔇 Sound OFF'}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGame = () => (
    <View style={styles.gameContainer}>
      {/* Game UI */}
      <View style={styles.gameUI}>
        <View style={styles.topBar}>
          <Text style={styles.scoreText}>Score: {score}</Text>
          <Text style={styles.timeText}>Time: {timeLeft}s</Text>
          <Text style={styles.comboText}>Combo: {combo}x</Text>
        </View>
        
        <View style={styles.healthBars}>
          <View style={styles.healthBarContainer}>
            <Text style={styles.healthLabel}>YOU</Text>
            <View style={styles.healthBar}>
              <View style={[styles.healthFill, { width: `${playerHealth}%`, backgroundColor: playerHealth > 50 ? '#4CAF50' : playerHealth > 25 ? '#FF9800' : '#F44336' }]} />
            </View>
            <Text style={styles.healthText}>{playerHealth}%</Text>
          </View>
          
          <View style={styles.healthBarContainer}>
            <Text style={styles.healthLabel}>OPPONENT</Text>
            <View style={styles.healthBar}>
              <View style={[styles.healthFill, { width: `${opponentHealth}%`, backgroundColor: opponentHealth > 50 ? '#4CAF50' : opponentHealth > 25 ? '#FF9800' : '#F44336' }]} />
            </View>
            <Text style={styles.healthText}>{opponentHealth}%</Text>
          </View>
        </View>
      </View>
      
      {/* Game Area */}
      <View style={styles.gameArea}>
        {/* Player */}
        <View style={styles.fighterContainer}>
          <View style={styles.playerHealthBar}>
            <Text style={styles.playerHealthLabel}>YOU</Text>
            <View style={styles.smallHealthBar}>
              <View style={[styles.smallHealthFill, { 
                width: `${playerHealth}%`, 
                backgroundColor: playerHealth > 50 ? '#4CAF50' : playerHealth > 25 ? '#FF9800' : '#F44336' 
              }]} />
            </View>
            <Text style={styles.smallHealthText}>{playerHealth}%</Text>
          </View>
          <View style={[styles.fighterBox, getPlayerStanceStyle()]}>
            <Image 
              source={getPlayerBoxerImage()} 
              style={styles.boxerImage}
              resizeMode="contain"
            />
            {punchType && <Text style={styles.punchText}>{punchType.toUpperCase()}!</Text>}
            {playerStance === 'punching' && <Text style={styles.actionText}>PUNCHING!</Text>}
            {playerStance === 'blocking' && <Text style={styles.actionText}>BLOCKING!</Text>}
            {playerStance.includes('dodging') && <Text style={styles.actionText}>DODGING!</Text>}
            {playerStance === 'knocked_out' && <Text style={styles.knockedOutText}>💀 KNOCKED OUT!</Text>}
          </View>
        </View>
        
        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>VS</Text>
        </View>
        
        {/* Opponent */}
        <View style={styles.fighterContainer}>
          <View style={styles.opponentHealthBar}>
            <Text style={styles.playerHealthLabel}>OPPONENT</Text>
            <View style={styles.smallHealthBar}>
              <View style={[styles.smallHealthFill, { 
                width: `${opponentHealth}%`, 
                backgroundColor: opponentHealth > 50 ? '#4CAF50' : opponentHealth > 25 ? '#FF9800' : '#F44336' 
              }]} />
            </View>
            <Text style={styles.smallHealthText}>{opponentHealth}%</Text>
          </View>
          <View style={[styles.fighterBox, getOpponentStanceStyle()]}>
            <Image 
              source={getOpponentBoxerImage()} 
              style={styles.boxerImage}
              resizeMode="contain"
            />
            {opponentAction && <Text style={styles.actionText}>{opponentAction.toUpperCase()}!</Text>}
            {opponentReaction === 'hit' && <Text style={styles.hitText}>💥 HIT!</Text>}
            {opponentReaction === 'miss' && <Text style={styles.missText}>❌ MISS!</Text>}
            {opponentReaction === 'blocked' && <Text style={styles.blockedText}>🛡️ BLOCKED!</Text>}
            {opponentReaction === 'hit_player' && <Text style={styles.hitText}>💥 HITS YOU!</Text>}
            {opponentStance === 'knocked_out' && <Text style={styles.knockedOutText}>💀 KNOCKED OUT!</Text>}
          </View>
        </View>
      </View>
      
      {/* Controls Display */}
      <View style={styles.controlsDisplay}>
        <Text style={styles.controlsText}>🥊 PUNCH: A (Jab), S (Hook), D (Uppercut)</Text>
        <Text style={styles.controlsText}>🛡️ DEFEND: W (Dodge Up), X (Dodge Down), SPACE (Block)</Text>
        <Text style={styles.controlsText}>⏸️ PAUSE: P</Text>
        <Text style={styles.opponentInfoText}>🤖 Opponent AI: Reacts to your moves!</Text>
      </View>
    </View>
  );

  const renderPaused = () => (
    <View style={styles.pausedContainer}>
      <Text style={styles.pausedTitle}>PAUSED</Text>
      <TouchableOpacity style={styles.resumeButton} onPress={resumeGame}>
        <Text style={styles.buttonText}>Resume</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuButton} onPress={resetGame}>
        <Text style={styles.buttonText}>Main Menu</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGameOver = () => (
    <View style={styles.gameOverContainer}>
      <Text style={styles.gameOverTitle}>FIGHT OVER!</Text>
      <Text style={styles.finalScore}>Final Score: {score}</Text>
      <Text style={styles.resultText}>
        {opponentHealth === 0 ? "🎉 YOU WON! 🎉" : "💪 Great Fight! 💪"}
      </Text>
      <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
        <Text style={styles.buttonText}>Play Again</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuButton} onPress={resetGame}>
        <Text style={styles.buttonText}>Main Menu</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ImageBackgroundComponent style={styles.container}>
      <View style={styles.content}>
        {gameState === 'menu' && renderMenu()}
        {gameState === 'playing' && renderGame()}
        {gameState === 'paused' && renderPaused()}
        {gameState === 'gameOver' && renderGameOver()}
      </View>
    </ImageBackgroundComponent>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  menuContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 30,
    borderRadius: 20,
    width: "100%",
    maxWidth: 500,
  },
  gameTitle: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 10,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  gameSubtitle: {
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  controlsInfo: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 20,
    borderRadius: 10,
    marginBottom: 30,
    width: "100%",
  },
  controlsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 15,
  },
  controlText: {
    fontSize: 14,
    color: "#fff",
    marginBottom: 5,
    textAlign: "center",
  },
  startButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  profileButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  soundButton: {
    backgroundColor: "#9C27B0",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  logoutButton: {
    backgroundColor: "#F44336",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  gameContainer: {
    flex: 1,
    width: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 20,
    padding: 20,
  },
  gameUI: {
    marginBottom: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  comboText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF6B6B",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  healthBars: {
    marginBottom: 20,
  },
  healthBarContainer: {
    marginBottom: 15,
  },
  healthLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  healthBar: {
    height: 20,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 10,
    overflow: "hidden",
  },
  healthFill: {
    height: "100%",
    borderRadius: 10,
    transition: "width 0.3s ease",
  },
  healthText: {
    fontSize: 12,
    color: "#fff",
    textAlign: "right",
    marginTop: 2,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  gameArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fighterContainer: {
    alignItems: "center",
    marginVertical: 20,
    position: "relative",
  },
  playerHealthBar: {
    position: "absolute",
    top: -50,
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 5,
    borderRadius: 5,
    minWidth: 80,
  },
  opponentHealthBar: {
    position: "absolute",
    top: -50,
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 5,
    borderRadius: 5,
    minWidth: 80,
  },
  playerHealthLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 2,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  smallHealthBar: {
    height: 8,
    width: 60,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 2,
  },
  smallHealthFill: {
    height: "100%",
    borderRadius: 4,
    transition: "width 0.3s ease",
  },
  smallHealthText: {
    fontSize: 8,
    color: "#fff",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  fighterBox: {
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    minWidth: 200,
    minHeight: 200,
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  boxerImage: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  fighterText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 10,
  },
  punchText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFD700",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
  },
  actionText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
  },
  hitText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF4444",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
  },
  missText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#888",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
  },
  blockedText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4CAF50",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
  },
  knockedOutText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF0000",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginTop: 5,
  },
  vsContainer: {
    marginVertical: 20,
  },
  vsText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FF6B6B",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  controlsDisplay: {
    alignItems: "center",
    marginTop: 20,
  },
  controlsText: {
    fontSize: 14,
    color: "#fff",
    textAlign: "center",
    marginBottom: 5,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  opponentInfoText: {
    fontSize: 12,
    color: "#FFD700",
    textAlign: "center",
    marginTop: 10,
    fontStyle: "italic",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  pausedContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 30,
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
  },
  pausedTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  resumeButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  menuButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  gameOverContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 30,
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
  },
  gameOverTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  finalScore: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: 15,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  resultText: {
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  playAgainButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  // Player stance styles
  readyStance: {
    backgroundColor: "rgba(76, 175, 80, 0.3)",
    borderColor: "#4CAF50",
  },
  punchingStance: {
    backgroundColor: "rgba(255, 193, 7, 0.4)",
    borderColor: "#FFC107",
    transform: [{ scale: 1.1 }],
  },
  blockingStance: {
    backgroundColor: "rgba(33, 150, 243, 0.4)",
    borderColor: "#2196F3",
    transform: [{ scale: 0.95 }],
  },
  dodgingUpStance: {
    backgroundColor: "rgba(156, 39, 176, 0.4)",
    borderColor: "#9C27B0",
    transform: [{ translateY: -10 }],
  },
  dodgingDownStance: {
    backgroundColor: "rgba(156, 39, 176, 0.4)",
    borderColor: "#9C27B0",
    transform: [{ translateY: 10 }],
  },
  knockedOutStance: {
    backgroundColor: "rgba(244, 67, 54, 0.4)",
    borderColor: "#F44336",
    transform: [{ rotate: "15deg" }],
  },
  // Opponent stance styles
  opponentReadyStance: {
    backgroundColor: "rgba(255, 87, 34, 0.3)",
    borderColor: "#FF5722",
  },
  opponentPunchingStance: {
    backgroundColor: "rgba(255, 152, 0, 0.4)",
    borderColor: "#FF9800",
    transform: [{ scale: 1.1 }],
  },
  opponentBlockingStance: {
    backgroundColor: "rgba(63, 81, 181, 0.4)",
    borderColor: "#3F51B5",
    transform: [{ scale: 0.95 }],
  },
  opponentDodgingUpStance: {
    backgroundColor: "rgba(233, 30, 99, 0.4)",
    borderColor: "#E91E63",
    transform: [{ translateY: -10 }],
  },
  opponentDodgingDownStance: {
    backgroundColor: "rgba(233, 30, 99, 0.4)",
    borderColor: "#E91E63",
    transform: [{ translateY: 10 }],
  },
  opponentKnockedOutStance: {
    backgroundColor: "rgba(244, 67, 54, 0.4)",
    borderColor: "#F44336",
    transform: [{ rotate: "-15deg" }],
  },
});
