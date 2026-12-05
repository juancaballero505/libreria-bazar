"use client";

import { useState, useRef, useEffect } from "react";

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Volumen inicial suave (20%) para no asustar al visitante
    audio.volume = 0.2;

    // Arranca automáticamente con el primer clic en cualquier lugar de la web
    const handleFirstInteraction = () => {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Si el navegador lo bloquea, el usuario aún puede usar el botón
        });
    };

    window.addEventListener("click", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, []);

  const toggleMusic = (e: React.MouseEvent) => {
    e.stopPropagation(); // Evita que dispare el evento global de window
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/musica-fondo.mp3" loop preload="auto" />

      <button
        onClick={toggleMusic}
        aria-label={isPlaying ? "Silenciar música" : "Activar música"}
        style={{
          position: "fixed",
          bottom: "20px",
          left: "20px", // A la izquierda para no tapar tu botón de WhatsApp o Carrito
          zIndex: 9999,
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "9999px",
          padding: "10px 16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "14px",
          fontWeight: 500,
        }}
      >
        <span>{isPlaying ? "🔊" : "🔇"}</span>
        <span>{isPlaying ? "Música: ON" : "Música: OFF"}</span>
      </button>
    </>
  );
}
