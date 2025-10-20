import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { auth } from "../firebase/config";
import ImageBackgroundComponent from "./ImageBackground";
import soundManager from "../utils/soundManager";

const { width, height } = Dimensions.get('window');

export default function TwoPlayerBoxingScreen({ navigation }) {
  const [gameState, setGameState] = useState('menu'); // menu, playing, paused, gameOver
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [player1Health, setPlayer1Health] = useState(100);
  const [player2Health, setPlayer2Health] = useState(100);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameTimer, setGameTimer] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Player 1 states
  const [player1Stance, setPlayer1Stance] = useState('ready');
  const [player1Action, setPlayer1Action] = useState('');
  const [player1Reaction, setPlayer1Reaction] = useState('');
  
  // Player 2 states
  const [player2Stance, setPlayer2Stance] = useState('ready');
  const [player2Action, setPlayer2Action] = useState('');
  const [player2Reaction, setPlayer2Reaction] = useState('');

  // Player 1 controls (WASD + Space)
  const handlePlayer1KeyPress = useCallback((event) => {
    if (gameState !== 'playing') return;

    const key = event.key.toLowerCase();
    
    switch (key) {
      case 'a':
        performPlayer1Punch('jab');
        break;
      case 's':
        performPlayer1Punch('hook');
        break;
      case 'd':
        performPlayer1Punch('uppercut');
        break;
      case 'w':
        performPlayer1Dodge('up');
        break;
      case 'x':
        performPlayer1Dodge('down');
        break;
      case ' ':
        performPlayer1Block();
        break;
    }
  }, [gameState]);

  // Player 2 controls (Arrow keys + Enter)
  const handlePlayer2KeyPress = useCallback((event) => {
    if (gameState !== 'playing') return;

    const key = event.key.toLowerCase();
    
    switch (key) {
      case 'arrowleft':
        performPlayer2Punch('jab');
        break;
      case 'arrowdown':
        performPlayer2Punch('hook');
        break;
      case 'arrowright':
        performPlayer2Punch('uppercut');
        break;
      case 'arrowup':
        performPlayer2Dodge('up');
        break;
      case 'enter':
        performPlayer2Block();
        break;
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'playing') {
      window.addEventListener('keydown', handlePlayer1KeyPress);
      window.addEventListener('keydown', handlePlayer2KeyPress);
      return () => {
        window.removeEventListener('keydown', handlePlayer1KeyPress);
        window.removeEventListener('keydown', handlePlayer2KeyPress);
      };
    }
  }, [gameState, handlePlayer1KeyPress, handlePlayer2KeyPress]);

  const startGame = () => {
    setGameState('playing');
    setPlayer1Score(0);
    setPlayer2Score(0);
    setPlayer1Health(100);
    setPlayer2Health(100);
    setTimeLeft(60);
    setPlayer1Stance('ready');
    setPlayer2Stance('ready');
    setPlayer1Action('');
    setPlayer2Action('');
    setPlayer1Reaction('');
    setPlayer2Reaction('');
    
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
      setPlayer1Health(prev => Math.min(100, prev + 1));
      setPlayer2Health(prev => Math.min(100, prev + 1));
    }, 2000); // Regenerate 1 health every 2 seconds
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

  // Player 1 actions
  const performPlayer1Punch = (type) => {
    if (gameState !== 'playing') return;
    
    setPlayer1Action(type);
    setPlayer1Stance('punching');
    setTimeout(() => {
      setPlayer1Action('');
      setPlayer1Stance('ready');
    }, 500);
    
    soundManager.playPunch();
    
    // Player 2 reaction to being hit
    setPlayer2Reaction('hit');
    setTimeout(() => setPlayer2Reaction(''), 400);
    
    const damage = Math.floor(Math.random() * 3) + 2; // Reduced from 10-25 to 2-5
    setPlayer2Health(prev => {
      const newHealth = Math.max(0, prev - damage);
      if (newHealth <= 0) {
        setPlayer2Stance('knocked_out');
        endGame();
        return 0;
      }
      return newHealth;
    });
    
    setPlayer1Score(prev => prev + damage);
  };

  const performPlayer1Dodge = (direction) => {
    if (gameState !== 'playing') return;
    
    setPlayer1Stance(`dodging_${direction}`);
    setTimeout(() => setPlayer1Stance('ready'), 300);
    
    setPlayer1Reaction('dodged');
    setTimeout(() => setPlayer1Reaction(''), 300);
  };

  const performPlayer1Block = () => {
    if (gameState !== 'playing') return;
    
    setPlayer1Stance('blocking');
    setTimeout(() => setPlayer1Stance('ready'), 400);
    
    setPlayer1Reaction('blocking');
    setTimeout(() => setPlayer1Reaction(''), 300);
  };

  // Player 2 actions
  const performPlayer2Punch = (type) => {
    if (gameState !== 'playing') return;
    
    setPlayer2Action(type);
    setPlayer2Stance('punching');
    setTimeout(() => {
      setPlayer2Action('');
      setPlayer2Stance('ready');
    }, 500);
    
    soundManager.playPunch();
    
    // Player 1 reaction to being hit
    setPlayer1Reaction('hit');
    setTimeout(() => setPlayer1Reaction(''), 400);
    
    const damage = Math.floor(Math.random() * 3) + 2; // Reduced from 10-25 to 2-5
    setPlayer1Health(prev => {
      const newHealth = Math.max(0, prev - damage);
      if (newHealth <= 0) {
        setPlayer1Stance('knocked_out');
        endGame();
        return 0;
      }
      return newHealth;
    });
    
    setPlayer2Score(prev => prev + damage);
  };

  const performPlayer2Dodge = (direction) => {
    if (gameState !== 'playing') return;
    
    setPlayer2Stance(`dodging_${direction}`);
    setTimeout(() => setPlayer2Stance('ready'), 300);
    
    setPlayer2Reaction('dodged');
    setTimeout(() => setPlayer2Reaction(''), 300);
  };

  const performPlayer2Block = () => {
    if (gameState !== 'playing') return;
    
    setPlayer2Stance('blocking');
    setTimeout(() => setPlayer2Stance('ready'), 400);
    
    setPlayer2Reaction('blocking');
    setTimeout(() => setPlayer2Reaction(''), 300);
  };

  const resetGame = () => {
    setGameState('menu');
    setPlayer1Score(0);
    setPlayer2Score(0);
    setPlayer1Health(100);
    setPlayer2Health(100);
    setTimeLeft(60);
    setPlayer1Stance('ready');
    setPlayer2Stance('ready');
    setPlayer1Action('');
    setPlayer2Action('');
    setPlayer1Reaction('');
    setPlayer2Reaction('');
    
    if (gameTimer) {
      clearInterval(gameTimer);
      setGameTimer(null);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Stickman component
  const StickmanFigure = ({ stance, action, reaction, playerName, isPlayer1 }) => {
    const getStickmanStyle = () => {
      const baseStyle = {
        width: 120,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        margin: 10,
      };

      switch (stance) {
        case 'punching':
          return { ...baseStyle, transform: [{ scale: 1.1 }] };
        case 'blocking':
          return { ...baseStyle, transform: [{ scale: 0.9 }] };
        case 'dodging_up':
          return { ...baseStyle, transform: [{ translateY: -15 }] };
        case 'dodging_down':
          return { ...baseStyle, transform: [{ translateY: 15 }] };
        case 'knocked_out':
          return { ...baseStyle, transform: [{ rotate: isPlayer1 ? '15deg' : '-15deg' }] };
        default:
          return baseStyle;
      }
    };

    return (
      <View style={getStickmanStyle()}>
        {/* Stickman Head */}
        <View style={[styles.stickmanHead, { backgroundColor: stance === 'knocked_out' ? '#FF4444' : '#FFDBAC' }]}>
          <Text style={styles.stickmanEyes}>
            {stance === 'knocked_out' ? 'X X' : 'O O'}
          </Text>
        </View>
        
        {/* Stickman Body */}
        <View style={[styles.stickmanBody, { 
          backgroundColor: stance === 'punching' ? '#FFD700' : '#4CAF50',
          transform: stance === 'punching' ? [{ scale: 1.1 }] : [{ scale: 1 }]
        }]} />
        
        {/* Stickman Arms */}
        <View style={styles.stickmanArms}>
          <View style={[styles.stickmanArm, { 
            backgroundColor: stance === 'punching' ? '#FF6B6B' : '#8BC34A',
            transform: stance === 'punching' ? [{ rotate: '45deg' }] : [{ rotate: '0deg' }]
          }]} />
          <View style={[styles.stickmanArm, { 
            backgroundColor: stance === 'punching' ? '#FF6B6B' : '#8BC34A',
            transform: stance === 'punching' ? [{ rotate: '-45deg' }] : [{ rotate: '0deg' }]
          }]} />
        </View>
        
        {/* Stickman Legs */}
        <View style={styles.stickmanLegs}>
          <View style={[styles.stickmanLeg, { 
            backgroundColor: stance === 'dodging_up' ? '#FF9800' : '#2196F3',
            transform: stance === 'dodging_up' ? [{ rotate: '15deg' }] : [{ rotate: '0deg' }]
          }]} />
          <View style={[styles.stickmanLeg, { 
            backgroundColor: stance === 'dodging_up' ? '#FF9800' : '#2196F3',
            transform: stance === 'dodging_up' ? [{ rotate: '-15deg' }] : [{ rotate: '0deg' }]
          }]} />
        </View>
        
        {/* Action Text */}
        {action && <Text style={styles.actionText}>{action.toUpperCase()}!</Text>}
        {reaction === 'hit' && <Text style={styles.hitText}>💥 HIT!</Text>}
        {reaction === 'dodged' && <Text style={styles.missText}>❌ DODGED!</Text>}
        {reaction === 'blocking' && <Text style={styles.blockedText}>🛡️ BLOCKING!</Text>}
        {stance === 'knocked_out' && <Text style={styles.knockedOutText}>💀 KO!</Text>}
        
        {/* Player Name */}
        <Text style={styles.playerNameText}>{playerName}</Text>
      </View>
    );
  };

// More realistic boxer made with simple shapes
const BoxerFigure = ({ stance, action, reaction, playerName, isPlayer1 }) => {
  const getContainerStyle = () => {
    const base = {
      width: 140,
      height: 170,
      justifyContent: 'flex-start',
      alignItems: 'center',
      margin: 10,
    };
    switch (stance) {
      case 'punching':
        return { ...base, transform: [{ scale: 1.05 }] };
      case 'blocking':
        return { ...base, transform: [{ translateY: -6 }] };
      case 'dodging_up':
        return { ...base, transform: [{ translateY: -16 }] };
      case 'dodging_down':
        return { ...base, transform: [{ translateY: 12 }] };
      case 'knocked_out':
        return { ...base, transform: [{ rotate: isPlayer1 ? '12deg' : '-12deg' }] };
      default:
        return base;
    }
  };

  const isPunching = stance === 'punching';
  const isBlocking = stance === 'blocking';
  const punchDirection = isPlayer1 ? 1 : -1; // towards center

  // Theming per player (colors/patterns)
  const theme = isPlayer1
    ? { skin: '#F0C9A9', glove: '#4FC3F7', shorts: '#F4C430', waistband: '#8D6E63' }
    : { skin: '#E6C29B', glove: '#1E88E5', shorts: '#D32F2F', waistband: '#FFFFFF' };

  // Determine glove transforms based on punch type
  const leftGloveStyle = [];
  const rightGloveStyle = [];

  if (isPunching) {
    switch (action) {
      case 'jab':
        // Lead hand extends straight (left for P1, right for P2)
        if (isPlayer1) {
          leftGloveStyle.push({ transform: [{ translateX: 26 * punchDirection }] });
        } else {
          rightGloveStyle.push({ transform: [{ translateX: 26 * punchDirection }] });
        }
        break;
      case 'hook':
        if (isPlayer1) {
          leftGloveStyle.push({ transform: [{ translateX: 18 * punchDirection }, { rotate: '-25deg' }] });
        } else {
          rightGloveStyle.push({ transform: [{ translateX: 18 * punchDirection }, { rotate: '25deg' }] });
        }
        break;
      case 'uppercut':
        if (isPlayer1) {
          leftGloveStyle.push({ transform: [{ translateX: 14 * punchDirection }, { translateY: -10 }] });
        } else {
          rightGloveStyle.push({ transform: [{ translateX: 14 * punchDirection }, { translateY: -10 }] });
        }
        break;
      default:
        // generic punch
        if (isPlayer1) leftGloveStyle.push({ transform: [{ translateX: 16 * punchDirection }] });
        else rightGloveStyle.push({ transform: [{ translateX: 16 * punchDirection }] });
    }
  }

  return (
    <View style={getContainerStyle()}>
      {/* Visuals flipped for Player 2 so both face center */}
      <View style={[styles.boxerVisual, !isPlayer1 && { transform: [{ scaleX: -1 }] }]}> 
      {/* Health area spacing handled by parent */}
      {/* Head */}
      <View style={[styles.boxerHead, { backgroundColor: theme.skin }] }>
        <View style={styles.boxerFaceRow}>
          <View style={styles.boxerEye} />
          <View style={styles.boxerEye} />
        </View>
        <View style={styles.boxerMouth} />
      </View>

      {/* Neck */}
      <View style={[styles.boxerNeck, { backgroundColor: theme.skin }]} />

      {/* Shoulders */}
      <View style={[styles.boxerShoulders, { backgroundColor: theme.waistband }]} />

      {/* Torso */}
      <View style={[styles.boxerTorso, { backgroundColor: '#2E7D32' }]} />

      {/* Arms + Gloves */}
      <View style={styles.boxerArmsRow}>
        <View style={[styles.boxerArm, { backgroundColor: theme.skin }, isBlocking && { transform: [{ rotate: '-35deg' }] }]} />
        <View style={[styles.boxerArm, { backgroundColor: theme.skin }, isBlocking && { transform: [{ rotate: '35deg' }] }]} />
      </View>
      <View style={styles.boxerGlovesRow}>
        <View style={[styles.boxerGlove, { backgroundColor: theme.glove }, ...leftGloveStyle]} />
        <View style={[styles.boxerGlove, { backgroundColor: theme.glove }, ...rightGloveStyle]} />
      </View>

      {/* Shorts */}
      <View style={[styles.boxerShorts, { backgroundColor: theme.shorts }]} />
      {/* Waistband */}
      <View style={[styles.boxerWaistband, { backgroundColor: theme.waistband }]} />
      {/* Decorative stripes for Player 2 shorts */}
      {!isPlayer1 && (
        <View style={styles.boxerStripeRow}>
          <View style={styles.boxerStripe} />
          <View style={styles.boxerStripe} />
          <View style={styles.boxerStripe} />
        </View>
      )}

      {/* Legs */}
      <View style={styles.boxerLegsRow}>
        <View style={[styles.boxerLeg, { backgroundColor: theme.skin }]} />
        <View style={[styles.boxerLeg, { backgroundColor: theme.skin }]} />
      </View>

      {/* Boots */}
      <View style={styles.boxerBootsRow}>
        <View style={styles.boxerBoot} />
        <View style={styles.boxerBoot} />
      </View>

      {/* Ground shadow */}
      <View style={styles.boxerShadow} />
      </View>

      {/* Action/Reaction Text */}
      {action ? <Text style={styles.actionText}>{action.toUpperCase()}!</Text> : null}
      {reaction === 'hit' ? <Text style={styles.hitText}>💥 HIT!</Text> : null}
      {reaction === 'dodged' ? <Text style={styles.missText}>❌ DODGED!</Text> : null}
      {reaction === 'blocking' ? <Text style={styles.blockedText}>🛡️ BLOCKING!</Text> : null}
      {stance === 'knocked_out' ? <Text style={styles.knockedOutText}>💀 KO!</Text> : null}

      {/* Name */}
      <Text style={styles.playerNameText}>{playerName}</Text>
    </View>
  );
};

  const renderMenu = () => (
    <View style={styles.menuContainer}>
      <Text style={styles.gameTitle}>🥊 Two Player Boxing 🥊</Text>
      <Text style={styles.gameSubtitle}>Ready to Fight Each Other?</Text>
      
      <View style={styles.controlsInfo}>
        <Text style={styles.controlsTitle}>Player 1 Controls (WASD):</Text>
        <Text style={styles.controlText}>A - Jab | S - Hook | D - Uppercut</Text>
        <Text style={styles.controlText}>W - Dodge Up | X - Dodge Down</Text>
        <Text style={styles.controlText}>SPACE - Block</Text>
        
        <Text style={styles.controlsTitle}>Player 2 Controls (Arrow Keys):</Text>
        <Text style={styles.controlText}>← - Jab | ↓ - Hook | → - Uppercut</Text>
        <Text style={styles.controlText}>↑ - Dodge Up | ENTER - Block</Text>
      </View>
      
      <TouchableOpacity style={styles.startButton} onPress={startGame}>
        <Text style={styles.buttonText}>START TWO PLAYER FIGHT!</Text>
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
          <Text style={styles.scoreText}>P1: {player1Score}</Text>
          <Text style={styles.timeText}>Time: {timeLeft}s</Text>
          <Text style={styles.scoreText}>P2: {player2Score}</Text>
        </View>
      </View>
      
      {/* Game Area with Stickman Figures */}
      <View style={styles.gameArea}>
        <View style={styles.fightersContainer}>
          {/* Player 1 Boxer with Health Bar */}
          <View style={styles.playerContainer}>
            <View style={styles.playerHealthBar}>
              <Text style={styles.playerHealthLabel}>P1</Text>
              <View style={styles.smallHealthBar}>
                <View style={[styles.smallHealthFill, { 
                  width: `${player1Health}%`, 
                  backgroundColor: player1Health > 50 ? '#4CAF50' : player1Health > 25 ? '#FF9800' : '#F44336' 
                }]} />
              </View>
              <Text style={styles.smallHealthText}>{player1Health}%</Text>
            </View>
            <BoxerFigure 
              stance={player1Stance}
              action={player1Action}
              reaction={player1Reaction}
              playerName="PLAYER 1"
              isPlayer1={true}
            />
          </View>
          
          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>
          
          {/* Player 2 Boxer with Health Bar */}
          <View style={styles.playerContainer}>
            <View style={styles.playerHealthBar}>
              <Text style={styles.playerHealthLabel}>P2</Text>
              <View style={styles.smallHealthBar}>
                <View style={[styles.smallHealthFill, { 
                  width: `${player2Health}%`, 
                  backgroundColor: player2Health > 50 ? '#4CAF50' : player2Health > 25 ? '#FF9800' : '#F44336' 
                }]} />
              </View>
              <Text style={styles.smallHealthText}>{player2Health}%</Text>
            </View>
            <BoxerFigure 
              stance={player2Stance}
              action={player2Action}
              reaction={player2Reaction}
              playerName="PLAYER 2"
              isPlayer1={false}
            />
          </View>
        </View>
      </View>
      
      {/* Controls Display */}
      <View style={styles.controlsDisplay}>
        <Text style={styles.controlsText}>🥊 P1: A,S,D (punch) | W,X (dodge) | SPACE (block)</Text>
        <Text style={styles.controlsText}>🥊 P2: ←,↓,→ (punch) | ↑ (dodge) | ENTER (block)</Text>
        <Text style={styles.controlsText}>⏸️ PAUSE: P</Text>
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

  const renderGameOver = () => {
    const winner = player1Health === 0 ? "Player 2" : player2Health === 0 ? "Player 1" : 
                   player1Score > player2Score ? "Player 1" : player2Score > player1Score ? "Player 2" : "Tie";
    
    return (
      <View style={styles.gameOverContainer}>
        <Text style={styles.gameOverTitle}>FIGHT OVER!</Text>
        <Text style={styles.finalScore}>P1: {player1Score} | P2: {player2Score}</Text>
        <Text style={styles.resultText}>
          {winner === "Tie" ? "🤝 TIE GAME! 🤝" : `🏆 ${winner} WINS! 🏆`}
        </Text>
        <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
          <Text style={styles.buttonText}>Play Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={resetGame}>
          <Text style={styles.buttonText}>Main Menu</Text>
        </TouchableOpacity>
      </View>
    );
  };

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
    maxWidth: 600,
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
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: 10,
    marginTop: 10,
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
  fightersContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
  },
  playerContainer: {
    alignItems: "center",
    position: "relative",
  },
  playerHealthBar: {
    position: "absolute",
    top: -40,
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
  vsContainer: {
    marginHorizontal: 20,
  },
  vsText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FF6B6B",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  // Stickman styles
  stickmanHead: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
    borderWidth: 2,
    borderColor: "#000",
  },
  // Boxer styles
  boxerVisual: {
    alignItems: 'center',
  },
  boxerHead: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFDBAC',
    borderWidth: 2,
    borderColor: '#000',
  },
  boxerFaceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 8,
  },
  boxerEye: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#000',
  },
  boxerMouth: {
    alignSelf: 'center',
    width: 12,
    height: 3,
    backgroundColor: '#000',
    borderRadius: 2,
    marginTop: 3,
  },
  boxerNeck: {
    width: 10,
    height: 6,
    backgroundColor: '#FFDBAC',
    borderWidth: 2,
    borderColor: '#000',
    marginTop: -2,
    marginBottom: 2,
  },
  boxerShoulders: {
    width: 60,
    height: 10,
    backgroundColor: '#1E88E5',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 2,
    borderColor: '#000',
  },
  boxerTorso: {
    width: 44,
    height: 48,
    backgroundColor: '#1E88E5',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderWidth: 2,
    borderColor: '#000',
  },
  boxerArmsRow: {
    position: 'absolute',
    top: 54,
    width: 120,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  boxerArm: {
    width: 30,
    height: 10,
    backgroundColor: '#FFDBAC',
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 5,
  },
  boxerGlovesRow: {
    position: 'absolute',
    top: 54,
    width: 120,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  boxerGlove: {
    width: 18,
    height: 18,
    backgroundColor: '#E53935',
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#000',
  },
  boxerShorts: {
    width: 48,
    height: 22,
    backgroundColor: '#263238',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderWidth: 2,
    borderColor: '#000',
    marginTop: 4,
  },
  boxerWaistband: {
    position: 'absolute',
    top: 106,
    width: 54,
    height: 6,
    borderRadius: 3,
  },
  boxerStripeRow: {
    position: 'absolute',
    top: 110,
    width: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  boxerStripe: {
    width: 6,
    height: 20,
    backgroundColor: '#FFFFFF',
    opacity: 0.8,
  },
  boxerLegsRow: {
    width: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  boxerLeg: {
    width: 10,
    height: 28,
    backgroundColor: '#FFDBAC',
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 4,
  },
  boxerBootsRow: {
    width: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  boxerBoot: {
    width: 12,
    height: 6,
    backgroundColor: '#212121',
    borderRadius: 3,
  },
  boxerShadow: {
    width: 80,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 4,
    marginTop: 4,
  },
  stickmanEyes: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#000",
  },
  stickmanBody: {
    width: 8,
    height: 40,
    marginBottom: 5,
    borderWidth: 2,
    borderColor: "#000",
  },
  stickmanArms: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 40,
    marginBottom: 5,
  },
  stickmanArm: {
    width: 4,
    height: 25,
    borderWidth: 1,
    borderColor: "#000",
  },
  stickmanLegs: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 1000,
  },
  stickmanLeg: {
    width: 4,
    height: 30,
    borderWidth: 1,
    borderColor: "#000",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF6B6B",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
    textAlign: "center",
  },
  hitText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF4444",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
    textAlign: "center",
  },
  missText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#888",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
    textAlign: "center",
  },
  blockedText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#4CAF50",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
    textAlign: "center",
  },
  knockedOutText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF0000",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginTop: 5,
    textAlign: "center",
  },
  playerNameText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginTop: 5,
    textAlign: "center",
  },
  controlsDisplay: {
    alignItems: "center",
    marginTop: 20,
  },
  controlsText: {
    fontSize: 12,
    color: "#fff",
    textAlign: "center",
    marginBottom: 3,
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
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: 15,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  resultText: {
    fontSize: 24,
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
});
