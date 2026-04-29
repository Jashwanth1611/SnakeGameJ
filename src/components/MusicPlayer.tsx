import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Disc3 } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Electric Dreams', artist: 'AI GEN - Synthwave', duration: '3:20', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: 2, title: 'Cybernetic Flow', artist: 'AI GEN - Ambient', duration: '4:15', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3' },
  { id: 3, title: 'Grid Runner', artist: 'AI GEN - Breakbeat', duration: '2:50', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('0:00');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // Handle play/pause
  useEffect(() => {
    if (isPlaying) {
      const playPromise = audioRef.current?.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  // Handle time update
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
      
      const mins = Math.floor(current / 60);
      const secs = Math.floor(current % 60);
      setCurrentTimeFormatted(`${mins}:${secs.toString().padStart(2, '0')}`);
    }
  };

  // Handle track ended
  const handleEnded = () => {
    handleNext();
  };

  // Skip tracks
  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
    setCurrentTimeFormatted('0:00');
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
    setCurrentTimeFormatted('0:00');
    setIsPlaying(true);
  };

  // Handle Seek
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && audioRef.current) {
      const width = progressRef.current.clientWidth;
      const offset = e.nativeEvent.offsetX;
      const duration = audioRef.current.duration;
      audioRef.current.currentTime = (offset / width) * duration;
    }
  };

  // Handle Volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  return (
    <div className="flex flex-col h-full w-full p-6">
      <audio 
        ref={audioRef} 
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Player Header - Top Controls */}
      <div className="flex items-center justify-end mb-6">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-gray-500 hover:text-white transition-colors"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Now Playing Art */}
      <div className="relative w-full aspect-square bg-[#0c0c0c] rounded-lg mb-6 overflow-hidden border border-[#222] flex items-center justify-center group flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-900/20 to-blue-900/20 group-hover:scale-105 transition-transform duration-700" />
        <Disc3 className={`w-24 h-24 text-cyan-500/30 ${isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`} />
        
        {/* Equalizer overlay */}
        {isPlaying && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 h-8 items-end">
            {[...Array(7)].map((_, i) => (
              <div 
                key={i}
                className="w-1 bg-cyan-500/80 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                style={{ 
                  height: `${Math.random() * 80 + 20}%`,
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: `${Math.random() * 0.3 + 0.3}s`,
                  animation: 'pulse 1s ease-in-out infinite'
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Track Info */}
      <div className="text-center mb-6">
        <h3 className="text-white font-bold text-lg tracking-wider mb-1 truncate">
          {currentTrack.title}
        </h3>
        <p className="text-gray-500 font-mono text-[10px] uppercase tracking-widest truncate">
          {currentTrack.artist}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-[10px] font-mono text-gray-500 mb-2">
          <span>{currentTimeFormatted}</span>
          <span>{currentTrack.duration}</span>
        </div>
        <div 
          ref={progressRef}
          onClick={handleSeek}
          className="h-1 bg-[#222] rounded-full cursor-pointer relative overflow-hidden"
        >
          <div 
            className="absolute top-0 left-0 bottom-0 bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 mb-8 flex-shrink-0">
        <button 
          onClick={handlePrev}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <SkipBack className="w-5 h-5 fill-current" />
        </button>
        
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-14 h-14 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform shadow-[0_0_15px_rgba(255,255,255,0.3)]"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-1" />
          )}
        </button>
        
        <button 
          onClick={handleNext}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <SkipForward className="w-5 h-5 fill-current" />
        </button>
      </div>

      {/* Tracklist Mini */}
      <div className="mt-auto flex flex-col flex-1 min-h-0">
        <h2 className="text-xs font-bold uppercase text-gray-400 tracking-[0.2em] mb-4 flex-shrink-0">Neural Playlist</h2>
        <div className="space-y-4 overflow-y-auto pr-2 pb-4 scrollbar-thin scrollbar-thumb-[#333] scrollbar-track-transparent">
          {TRACKS.map((track, i) => (
            <div 
              key={track.id} 
              onClick={() => {
                setCurrentTrackIndex(i);
                setIsPlaying(true);
              }}
              className={`flex items-center p-3 cursor-pointer group transition-colors ${
                i === currentTrackIndex 
                  ? 'bg-cyan-950/30 border-l-2 border-cyan-500' 
                  : 'hover:bg-[#111] border-l-2 border-transparent'
              }`}
            >
              <div className={`w-10 h-10 rounded flex flex-shrink-0 items-center justify-center font-bold mr-3 ${
                i === currentTrackIndex 
                  ? 'bg-gradient-to-br from-cyan-600 to-blue-800 text-white' 
                  : 'bg-[#1a1a1a] border border-[#333] text-gray-500 group-hover:text-pink-500'
              }`}>
                0{i + 1}
              </div>
              <div className="overflow-hidden">
                <div className={`text-sm font-semibold truncate ${
                  i === currentTrackIndex ? 'text-cyan-100' : 'text-gray-400'
                }`}>
                  {track.title}
                </div>
                <div className={`text-[10px] uppercase truncate mt-0.5 ${
                  i === currentTrackIndex ? 'text-cyan-400' : 'text-gray-600'
                }`}>
                  {track.artist}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
