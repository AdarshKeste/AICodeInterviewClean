"use client";

import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Camera, CameraOff } from 'lucide-react';

export default function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | undefined;
    
    const enableCamera = async () => {
      if (typeof window === 'undefined' || !navigator.mediaDevices) {
          setError("Media devices not supported.");
          return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasCamera(true);
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Camera access denied.");
        setHasCamera(false);
      }
    };

    enableCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <Card className="fixed bottom-4 right-4 w-48 h-36 z-50 overflow-hidden shadow-2xl border-2 border-primary/50 bg-card">
      {error ? (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-2">
            <CameraOff className="w-8 h-8 text-destructive mb-2"/>
            <p className="text-xs text-muted-foreground">{error}</p>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 ${hasCamera ? 'block' : 'hidden'}`}
        />
      )}
      {!hasCamera && !error && (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-2">
            <Camera className="w-8 h-8 text-primary animate-pulse"/>
            <p className="text-xs text-muted-foreground mt-2">Starting camera...</p>
        </div>
      )}
    </Card>
  );
}
