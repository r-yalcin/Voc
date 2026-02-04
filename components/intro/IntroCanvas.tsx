'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { prefersReducedMotion } from '@/lib/utils';

interface IntroCanvasProps {
    onReady?: () => void;
    isLowEnd?: boolean;
}

// Particle class for liquid glass effect
class Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    baseRadius: number;
    color: string;
    alpha: number;
    pulse: number;
    pulseSpeed: number;

    constructor(width: number, height: number) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.baseRadius = Math.random() * 80 + 40;
        this.radius = this.baseRadius;
        this.pulse = Math.random() * Math.PI * 2;
        this.pulseSpeed = 0.01 + Math.random() * 0.02;

        // Iridescent colors
        const colors = [
            'rgba(139, 92, 246, 0.15)',   // Violet
            'rgba(6, 182, 212, 0.12)',    // Cyan
            'rgba(244, 114, 182, 0.1)',   // Pink
            'rgba(59, 130, 246, 0.12)',   // Blue
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = 0.3 + Math.random() * 0.4;
    }

    update(width: number, height: number, mouseX: number, mouseY: number) {
        // Movement
        this.x += this.vx;
        this.y += this.vy;

        // Pulse
        this.pulse += this.pulseSpeed;
        this.radius = this.baseRadius + Math.sin(this.pulse) * 10;

        // Mouse interaction
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 200) {
            const force = (200 - dist) / 200;
            this.vx += (dx / dist) * force * 0.01;
            this.vy += (dy / dist) * force * 0.01;
        }

        // Boundary bounce
        if (this.x < -this.radius) this.x = width + this.radius;
        if (this.x > width + this.radius) this.x = -this.radius;
        if (this.y < -this.radius) this.y = height + this.radius;
        if (this.y > height + this.radius) this.y = -this.radius;

        // Damping
        this.vx *= 0.995;
        this.vy *= 0.995;
    }

    draw(ctx: CanvasRenderingContext2D) {
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius
        );

        gradient.addColorStop(0, this.color.replace(/[\d.]+\)$/, `${this.alpha})`));
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

export function IntroCanvas({ onReady, isLowEnd = false }: IntroCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const animationRef = useRef<number>(0);
    const [isVisible, setIsVisible] = useState(true);

    const reducedMotion = prefersReducedMotion();

    // Initialize particles
    const initParticles = useCallback((width: number, height: number) => {
        const count = isLowEnd || reducedMotion ? 6 : 12;
        particlesRef.current = Array.from(
            { length: count },
            () => new Particle(width, height)
        );
    }, [isLowEnd, reducedMotion]);

    // Animation loop
    const animate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        // Clear with fade effect
        ctx.fillStyle = 'rgba(9, 9, 11, 0.1)';
        ctx.fillRect(0, 0, width, height);

        // Update and draw particles
        particlesRef.current.forEach((particle) => {
            particle.update(width, height, mouseRef.current.x, mouseRef.current.y);
            particle.draw(ctx);
        });

        // Draw connections between nearby particles
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.05)';
        ctx.lineWidth = 1;

        for (let i = 0; i < particlesRef.current.length; i++) {
            for (let j = i + 1; j < particlesRef.current.length; j++) {
                const p1 = particlesRef.current[i];
                const p2 = particlesRef.current[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 250) {
                    const alpha = (1 - dist / 250) * 0.1;
                    ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }

        if (!reducedMotion && isVisible) {
            animationRef.current = requestAnimationFrame(animate);
        }
    }, [reducedMotion, isVisible]);

    // Setup canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio, 2);
            const rect = canvas.getBoundingClientRect();

            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;

            ctx.scale(dpr, dpr);

            // Re-init particles on resize
            initParticles(rect.width, rect.height);
        };

        resize();
        window.addEventListener('resize', resize);

        // Mouse tracking
        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouseRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        };

        window.addEventListener('mousemove', handleMouseMove);

        // Start animation
        if (!reducedMotion) {
            animationRef.current = requestAnimationFrame(animate);
        } else {
            // Draw static frame for reduced motion
            ctx.fillStyle = 'rgba(9, 9, 11, 1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            particlesRef.current.forEach((p) => p.draw(ctx));
        }

        // Signal ready
        onReady?.();

        // Visibility API to pause when hidden
        const handleVisibility = () => {
            setIsVisible(!document.hidden);
        };
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('visibilitychange', handleVisibility);
            cancelAnimationFrame(animationRef.current);
        };
    }, [animate, initParticles, onReady, reducedMotion]);

    // Resume/pause based on visibility
    useEffect(() => {
        if (isVisible && !reducedMotion) {
            animationRef.current = requestAnimationFrame(animate);
        } else {
            cancelAnimationFrame(animationRef.current);
        }
    }, [isVisible, animate, reducedMotion]);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ background: 'var(--color-bg-primary)' }}
            aria-hidden="true"
        />
    );
}
