import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import BottomNavigation from "@/components/bottom-navigation";
import { 
  ArrowLeft, 
  Trophy,
  Star,
  Zap,
  Target,
  Clock,
  Shuffle,
  GamepadIcon,
  Coins
} from "lucide-react";
import { useLocation } from "wouter";

export default function Games() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Memory Card Game State
  const [memoryCards, setMemoryCards] = useState<Array<{id: number, value: string, flipped: boolean, matched: boolean}>>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [memoryScore, setMemoryScore] = useState(0);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryGameActive, setMemoryGameActive] = useState(false);

  // Number Guessing Game State
  const [targetNumber, setTargetNumber] = useState(0);
  const [guess, setGuess] = useState("");
  const [guesses, setGuesses] = useState<Array<{guess: number, hint: string}>>([]);
  const [numberGameActive, setNumberGameActive] = useState(false);

  // Tea Rush Game State
  const [teaOrders, setTeaOrders] = useState<Array<{id: number, type: string, timer: number}>>([]);
  const [teaScore, setTeaScore] = useState(0);
  const [teaGameActive, setTeaGameActive] = useState(false);
  const [teaGameTimer, setTeaGameTimer] = useState(60);

  const updateCoins = useMutation({
    mutationFn: async (coinsToAdd: number) => {
      const response = await fetch(`/api/user/1/coins`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coins: coinsToAdd }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/1"] });
    },
  });

  // Memory Card Game Functions
  const foodEmojis = ["🍵", "🫖", "🥪", "🍪", "☕", "🧈", "🥛", "🍯"];
  
  const initMemoryGame = () => {
    const cards = [...foodEmojis, ...foodEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        value: emoji,
        flipped: false,
        matched: false
      }));
    setMemoryCards(cards);
    setFlippedCards([]);
    setMemoryScore(0);
    setMemoryMoves(0);
    setMemoryGameActive(true);
  };

  const flipCard = (cardId: number) => {
    if (flippedCards.length === 2 || memoryCards[cardId].matched || flippedCards.includes(cardId)) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);
    
    setMemoryCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, flipped: true } : card
    ));

    if (newFlippedCards.length === 2) {
      setMemoryMoves(prev => prev + 1);
      
      setTimeout(() => {
        const [first, second] = newFlippedCards;
        if (memoryCards[first].value === memoryCards[second].value) {
          setMemoryCards(prev => prev.map(card => 
            card.id === first || card.id === second 
              ? { ...card, matched: true }
              : card
          ));
          setMemoryScore(prev => prev + 10);
          
          // Check if game is complete
          const allMatched = memoryCards.every((card, index) => 
            card.matched || index === first || index === second
          );
          
          if (allMatched) {
            const bonus = Math.max(0, 50 - memoryMoves);
            const totalCoins = 20 + bonus;
            updateCoins.mutate(totalCoins);
            toast({
              title: "Memory Game Complete! 🧠",
              description: `You earned ${totalCoins} coins! (${memoryMoves} moves)`,
            });
            setMemoryGameActive(false);
          }
        } else {
          setMemoryCards(prev => prev.map(card => 
            card.id === first || card.id === second 
              ? { ...card, flipped: false }
              : card
          ));
        }
        setFlippedCards([]);
      }, 1000);
    }
  };

  // Number Guessing Game Functions
  const initNumberGame = () => {
    setTargetNumber(Math.floor(Math.random() * 100) + 1);
    setGuesses([]);
    setGuess("");
    setNumberGameActive(true);
  };

  const makeGuess = () => {
    const guessNum = parseInt(guess);
    if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) return;

    let hint = "";
    if (guessNum === targetNumber) {
      const coins = Math.max(5, 25 - guesses.length * 2);
      updateCoins.mutate(coins);
      toast({
        title: "Correct! 🎯",
        description: `You earned ${coins} coins in ${guesses.length + 1} guesses!`,
      });
      setNumberGameActive(false);
      hint = "🎉 Correct!";
    } else if (guessNum < targetNumber) {
      hint = "📈 Too low!";
    } else {
      hint = "📉 Too high!";
    }

    setGuesses(prev => [...prev, { guess: guessNum, hint }]);
    setGuess("");
  };

  // Tea Rush Game Functions
  const teaTypes = ["Regular Tea", "Masala Tea", "Ginger Tea", "Cardamom Tea"];
  
  const initTeaRushGame = () => {
    setTeaOrders([]);
    setTeaScore(0);
    setTeaGameActive(true);
    setTeaGameTimer(60);
    
    // Generate initial orders
    const initialOrders = Array.from({ length: 3 }, (_, i) => ({
      id: i,
      type: teaTypes[Math.floor(Math.random() * teaTypes.length)],
      timer: 10
    }));
    setTeaOrders(initialOrders);
  };

  const serveOrder = (orderId: number) => {
    setTeaOrders(prev => prev.filter(order => order.id !== orderId));
    setTeaScore(prev => prev + 10);
    
    // Add new order
    const newOrder = {
      id: Date.now(),
      type: teaTypes[Math.floor(Math.random() * teaTypes.length)],
      timer: 10
    };
    setTeaOrders(prev => [...prev, newOrder]);
  };

  // Tea Rush Game Timer Effect
  useEffect(() => {
    if (!teaGameActive) return;

    const interval = setInterval(() => {
      setTeaGameTimer(prev => {
        if (prev <= 1) {
          setTeaGameActive(false);
          const coins = Math.floor(teaScore / 2);
          updateCoins.mutate(coins);
          toast({
            title: "Tea Rush Complete! ☕",
            description: `You served ${teaScore / 10} orders and earned ${coins} coins!`,
          });
          return 0;
        }
        return prev - 1;
      });

      // Update order timers
      setTeaOrders(prev => prev.map(order => ({
        ...order,
        timer: Math.max(0, order.timer - 1)
      })).filter(order => order.timer > 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [teaGameActive, teaScore]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="gradient-bg text-black p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            className="text-black hover:bg-black/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-black flex items-center gap-2">
              <GamepadIcon className="h-6 w-6" />
              Fun Games
            </h1>
            <p className="text-sm opacity-80">Play games and earn coins!</p>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Memory Card Game */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Memory Match Game
              <Badge className="bg-yellow-100 text-yellow-800">20+ coins</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!memoryGameActive ? (
              <div className="text-center space-y-3">
                <p className="text-gray-600">Match all the food emoji pairs to win coins!</p>
                <Button onClick={initMemoryGame} className="w-full">
                  <Star className="h-4 w-4 mr-2" />
                  Start Memory Game
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Score: {memoryScore}</span>
                  <span>Moves: {memoryMoves}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {memoryCards.map((card) => (
                    <Button
                      key={card.id}
                      onClick={() => flipCard(card.id)}
                      className={`h-16 text-2xl ${
                        card.flipped || card.matched 
                          ? 'bg-white hover:bg-gray-50' 
                          : 'bg-gray-300 hover:bg-gray-400'
                      } ${card.matched ? 'border-2 border-green-500' : ''}`}
                      variant="outline"
                    >
                      {card.flipped || card.matched ? card.value : '?'}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Number Guessing Game */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              Number Guessing Game
              <Badge className="bg-blue-100 text-blue-800">5-25 coins</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!numberGameActive ? (
              <div className="text-center space-y-3">
                <p className="text-gray-600">Guess the number between 1-100!</p>
                <Button onClick={initNumberGame} className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  Start Number Game
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    placeholder="Enter 1-100"
                    className="flex-1 px-3 py-2 border rounded-md"
                    min="1"
                    max="100"
                  />
                  <Button onClick={makeGuess}>Guess</Button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {guesses.map((g, i) => (
                    <div key={i} className="flex justify-between items-center p-2 bg-gray-100 rounded">
                      <span>Guess: {g.guess}</span>
                      <span>{g.hint}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tea Rush Game */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-orange-500" />
              Tea Rush Challenge
              <Badge className="bg-orange-100 text-orange-800">Fast-paced</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!teaGameActive ? (
              <div className="text-center space-y-3">
                <p className="text-gray-600">Serve tea orders quickly in 60 seconds!</p>
                <Button onClick={initTeaRushGame} className="w-full">
                  <Zap className="h-4 w-4 mr-2" />
                  Start Tea Rush
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {teaGameTimer}s
                  </span>
                  <span className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Score: {teaScore}
                  </span>
                </div>
                <div className="space-y-2">
                  {teaOrders.map((order) => (
                    <div key={order.id} className="flex justify-between items-center p-3 bg-orange-50 rounded-lg border">
                      <div>
                        <p className="font-medium">{order.type}</p>
                        <p className="text-sm text-gray-600">Timer: {order.timer}s</p>
                      </div>
                      <Button 
                        onClick={() => serveOrder(order.id)}
                        size="sm"
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        Serve ☕
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Game Stats */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-yellow-500" />
              Game Rewards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Memory Game (Complete):</span>
                <span className="text-green-600">20+ coins</span>
              </div>
              <div className="flex justify-between">
                <span>Number Guessing (Win):</span>
                <span className="text-blue-600">5-25 coins</span>
              </div>
              <div className="flex justify-between">
                <span>Tea Rush (Per 2 orders):</span>
                <span className="text-orange-600">1 coin</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation currentPath="/games" />
    </div>
  );
}