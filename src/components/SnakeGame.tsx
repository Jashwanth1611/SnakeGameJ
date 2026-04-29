import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, Gamepad2, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 5;
const MIN_SPEED = 60;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Ensure food doesn't spawn on the snake
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 }); // Going up
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const directionRef = useRef<Point>(direction);

  const startGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    directionRef.current = { x: 0, y: -1 };
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood([{ x: 10, y: 10 }]));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (!gameStarted || gameOver) {
      if (e.key === ' ' || e.key === 'Enter') {
        startGame();
      }
      return;
    }

    if (e.key === ' ' || e.key === 'Escape') {
      setIsPaused(prev => !prev);
      return;
    }

    const currentDir = directionRef.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y === 0) directionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y === 0) directionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x === 0) directionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x === 0) directionRef.current = { x: 1, y: 0 };
        break;
    }
  }, [gameStarted, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (gameOver || isPaused || !gameStarted) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check Wall Collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check Self Collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check Food Collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const nextScore = s + 10;
            if (nextScore > highScore) setHighScore(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
          setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
      setDirection(directionRef.current);
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [gameOver, isPaused, gameStarted, food, highScore, speed]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-min mx-auto">
      {/* Header section */}
      <div className="flex items-center justify-between w-full mb-8">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-6 h-6 text-gray-400" />
          <h2 className="text-xl font-black tracking-tighter uppercase text-white">System <span className="text-cyan-500">Snake</span></h2>
        </div>
        <div className="flex items-center gap-12">
          <div className="text-center">
            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest leading-none mb-1">Score</div>
            <div className="text-2xl font-mono font-bold text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)] leading-none">{score.toString().padStart(5, '0')}</div>
          </div>
          <div className="text-center">
             <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest leading-none mb-1">High Score</div>
             <div className="text-2xl font-mono font-bold text-gray-300 leading-none">{highScore.toString().padStart(5, '0')}</div>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="relative bg-black border-2 border-[#333] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
        style={{
          width: `${GRID_SIZE * 20}px`,
          height: `${GRID_SIZE * 20}px`,
        }}
      >
        {/* Grid Background Effect */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to right, #333 1px, transparent 1px), linear-gradient(to bottom, #333 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {!gameStarted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-10 text-center">
            <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-[0.2em]">Ready?</h3>
            <button 
              onClick={startGame}
              className="px-8 py-3 bg-white text-black font-bold uppercase tracking-widest hover:scale-105 transition-transform text-sm cursor-pointer"
            >
              Start Sequence
            </button>
          </div>
        )}

        {isPaused && gameStarted && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10">
            <h3 className="text-2xl font-bold text-cyan-400 tracking-[0.3em] uppercase drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]">Paused</h3>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-10">
            <h3 className="text-3xl font-black text-pink-500 tracking-[0.2em] mb-2 uppercase drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]">System_Fail</h3>
            <p className="text-gray-400 font-mono mb-8 text-sm uppercase tracking-widest">Score: {score}</p>
            <button 
              onClick={startGame}
              className="px-8 py-3 border-2 border-pink-500 text-pink-500 font-bold uppercase tracking-widest hover:bg-pink-500 hover:text-black transition-colors text-sm shadow-[0_0_15px_rgba(236,72,153,0.3)] cursor-pointer"
            >
              Reboot Grid
            </button>
          </div>
        )}

        {/* Entities */}
        {gameStarted && snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className="absolute"
              style={{
                left: `${segment.x * 20}px`,
                top: `${segment.y * 20}px`,
                width: '19px',
                height: '19px',
                backgroundColor: isHead ? '#06b6d4' : '#0891b2',
                boxShadow: isHead ? '0 0 10px rgba(6,182,212,0.8)' : 'none',
                zIndex: isHead ? 5 : 2,
              }}
            />
          );
        })}
        {gameStarted && !gameOver && (
          <div
            className="absolute rounded-full animate-pulse"
            style={{
              left: `${food.x * 20}px`,
              top: `${food.y * 20}px`,
              width: '19px',
              height: '19px',
              backgroundColor: '#ec4899', // Pink-500
              boxShadow: '0 0 15px rgba(236,72,153,0.9)',
            }}
          />
        )}
      </div>

      <div className="mt-8 flex space-x-6 text-[10px] uppercase font-bold tracking-[0.3em] text-gray-500">
        <div className="flex items-center"><span className="w-5 h-5 bg-[#333] mr-2 flex items-center justify-center text-[10px] text-white rounded-[2px] pb-[1px]">W</span> UP</div>
        <div className="flex items-center"><span className="w-5 h-5 bg-[#333] mr-2 flex items-center justify-center text-[10px] text-white rounded-[2px] pb-[1px]">A</span> LEFT</div>
        <div className="flex items-center"><span className="w-5 h-5 bg-[#333] mr-2 flex items-center justify-center text-[10px] text-white rounded-[2px] pb-[1px]">S</span> DOWN</div>
        <div className="flex items-center"><span className="w-5 h-5 bg-[#333] mr-2 flex items-center justify-center text-[10px] text-white rounded-[2px] pb-[1px]">D</span> RIGHT</div>
      </div>
    </div>
  );
}
