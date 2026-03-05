'use client';

import { useEffect, useRef, useState } from 'react';

export default function BasketballGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [anklesBroken, setAnklesBroken] = useState(0);
  const [gameMessage, setGameMessage] = useState('Use Arrow Keys to Move & Break Ankles!');
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Game state
    const player = {
      x: 200,
      y: 400,
      size: 20,
      speed: 5,
      color: '#3b82f6',
      hasBall: true,
      lastDirection: '',
      directionChanges: [] as {time: number, direction: string}[]
    };
    
    const enrique = {
      x: 400,
      y: 400,
      size: 20,
      speed: 3.5,
      color: '#ef4444',
      isBroken: false,
      brokenTimer: 0,
      fallDirection: 0
    };
    
    const keys: {[key: string]: boolean} = {};
    
    // Event listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true;
      
      const direction = e.key.replace('Arrow', '');
      if (['Left', 'Right', 'Up', 'Down'].includes(direction)) {
        const now = Date.now();
        player.directionChanges.push({time: now, direction});
        player.directionChanges = player.directionChanges.filter(dc => now - dc.time < 500);
        
        // Check for quick crossover (2+ direction changes in 500ms)
        if (player.directionChanges.length >= 3 && !enrique.isBroken) {
          const distance = Math.hypot(player.x - enrique.x, player.y - enrique.y);
          if (distance < 100) {
            // ANKLE BREAKER!
            enrique.isBroken = true;
            enrique.brokenTimer = 120;
            enrique.fallDirection = Math.random() * Math.PI * 2;
            setAnklesBroken(prev => prev + 1);
            setScore(prev => prev + 100);
            setGameMessage('🔥 ANKLE BREAKER! ENRIQUE IS DOWN! 🔥');
            setTimeout(() => setGameMessage('Use Arrow Keys to Move & Break Ankles!'), 2000);
            player.directionChanges = [];
          }
        }
        
        player.lastDirection = direction;
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Game loop
    const gameLoop = () => {
      // Clear canvas
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw court lines
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(50, 50, 700, 500);
      
      // Center circle
      ctx.beginPath();
      ctx.arc(400, 300, 50, 0, Math.PI * 2);
      ctx.stroke();
      
      // Three point line (simplified)
      ctx.beginPath();
      ctx.arc(400, 50, 150, 0, Math.PI);
      ctx.stroke();
      
      // Move player
      if (keys['ArrowLeft']) player.x -= player.speed;
      if (keys['ArrowRight']) player.x += player.speed;
      if (keys['ArrowUp']) player.y -= player.speed;
      if (keys['ArrowDown']) player.y += player.speed;
      
      // Keep player in bounds
      player.x = Math.max(70, Math.min(730, player.x));
      player.y = Math.max(70, Math.min(530, player.y));
      
      // Enrique AI - chase player unless ankles broken
      if (enrique.isBroken) {
        enrique.brokenTimer--;
        if (enrique.brokenTimer <= 0) {
          enrique.isBroken = false;
        }
      } else {
        const dx = player.x - enrique.x;
        const dy = player.y - enrique.y;
        const distance = Math.hypot(dx, dy);
        
        if (distance > 50) {
          enrique.x += (dx / distance) * enrique.speed;
          enrique.y += (dy / distance) * enrique.speed;
        }
      }
      
      // Draw Enrique
      if (enrique.isBroken) {
        // Fallen on ground animation
        ctx.save();
        ctx.translate(enrique.x, enrique.y);
        ctx.rotate(enrique.fallDirection);
        ctx.fillStyle = enrique.color;
        ctx.fillRect(-25, -10, 50, 20);
        ctx.fillStyle = '#000000';
        ctx.font = '12px Arial';
        ctx.fillText('💀', 0, 5);
        ctx.restore();
        
        // Add text above
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ANKLES GONE!', enrique.x, enrique.y - 30);
      } else {
        // Standing Enrique
        ctx.fillStyle = enrique.color;
        ctx.beginPath();
        ctx.arc(enrique.x, enrique.y, enrique.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Face
        ctx.fillStyle = '#000000';
        ctx.fillRect(enrique.x - 5, enrique.y - 5, 3, 3);
        ctx.fillRect(enrique.x + 2, enrique.y - 5, 3, 3);
        
        // Label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ENRIQUE', enrique.x, enrique.y - 30);
      }
      
      // Draw player
      ctx.fillStyle = player.color;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw basketball
      if (player.hasBall) {
        ctx.fillStyle = '#ff8800';
        ctx.beginPath();
        ctx.arc(player.x + 15, player.y - 15, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      
      // Player label
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', player.x, player.y - 30);
      
      // Draw movement trail
      if (player.directionChanges.length > 0) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        player.directionChanges.forEach((dc, i) => {
          const opacity = 1 - (i / player.directionChanges.length);
          ctx.globalAlpha = opacity;
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
      
      requestAnimationFrame(gameLoop);
    };
    
    gameLoop();
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-6">
        <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
          ANKLE BREAKER 🏀
        </h1>
        <p className="text-xl text-orange-400 font-semibold">
          {gameMessage}
        </p>
      </div>
      
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-6 shadow-2xl">
        <div className="flex gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-green-400">{score}</div>
            <div className="text-sm text-gray-300">SCORE</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-400">{anklesBroken}</div>
            <div className="text-sm text-gray-300">ANKLES BROKEN</div>
          </div>
        </div>
      </div>
      
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="border-4 border-white/20 rounded-lg shadow-2xl"
      />
      
      <div className="mt-6 text-white/80 text-center max-w-lg">
        <p className="mb-2 font-semibold">🎮 HOW TO PLAY:</p>
        <p className="text-sm">
          Use Arrow Keys to move. Quickly change directions 3+ times near Enrique to perform a 
          devastating crossover and break his ankles! The closer you are, the better!
        </p>
      </div>
    </div>
  );
}
