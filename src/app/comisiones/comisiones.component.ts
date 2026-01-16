import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  originalX: number;
  originalY: number;
}

@Component({
  selector: 'app-comisiones',
  standalone: false,
  templateUrl: './comisiones.component.html',
  styleUrl: './comisiones.component.css'
})
export class ComisionesComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('particlesCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private animationFrameId!: number;
  private mouseX: number = -1000;
  private mouseY: number = -1000;
  private readonly particleCount = 100;
  private readonly mouseRadius = 100;
  private readonly repulsionStrength = 0.5;
  private resizeHandler = () => this.resizeCanvas();
  private mouseMoveHandler!: (event: MouseEvent) => void;

  ngOnInit(): void {
    // Inicialización
  }

  ngAfterViewInit(): void {
    this.initParticles();
    this.setupMouseListeners();
    this.animate();
  }

  ngOnDestroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.resizeHandler);
    if (this.mouseMoveHandler) {
      window.removeEventListener('mousemove', this.mouseMoveHandler);
    }
  }

  private setupMouseListeners(): void {
    // Escuchar eventos de mouse en toda la ventana para detectar movimiento sobre el componente
    this.mouseMoveHandler = (event: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      // Solo actualizar si el mouse está sobre el área del canvas
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      ) {
        this.mouseX = event.clientX - rect.left;
        this.mouseY = event.clientY - rect.top;
      } else {
        // Si el mouse está fuera, resetear la posición
        this.mouseX = -1000;
        this.mouseY = -1000;
      }
    };

    window.addEventListener('mousemove', this.mouseMoveHandler);
  }

  private initParticles(): void {
    this.canvas = this.canvasRef.nativeElement;
    this.ctx = this.canvas.getContext('2d')!;

    this.resizeCanvas();

    // Crear partículas
    for (let i = 0; i < this.particleCount; i++) {
      const particle: Particle = {
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
        color: `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.2})`,
        originalX: 0,
        originalY: 0
      };

      // Guardar posición original (se actualizará después)
      particle.originalX = particle.x;
      particle.originalY = particle.y;

      this.particles.push(particle);
    }

    // Listener para redimensionar el canvas
    window.addEventListener('resize', this.resizeHandler);
  }

  private resizeCanvas(): void {
    if (this.canvas) {
      const container = this.canvas.parentElement;
      if (container) {
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
      }
    }
  }

  private animate(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Primero actualizar posiciones y aplicar física
    this.particles.forEach((particle, index) => {
      // Calcular distancia al mouse
      const dx = particle.x - this.mouseX;
      const dy = particle.y - this.mouseY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Si el mouse está cerca, esparcir la partícula
      if (distance < this.mouseRadius) {
        const angle = Math.atan2(dy, dx);
        const force = (this.mouseRadius - distance) / this.mouseRadius;

        particle.vx += Math.cos(angle) * force * this.repulsionStrength;
        particle.vy += Math.sin(angle) * force * this.repulsionStrength;
      } else {
        // Movimiento normal (flotación suave)
        particle.vx += (Math.random() - 0.5) * 0.02;
        particle.vy += (Math.random() - 0.5) * 0.02;

        // Limitar velocidad
        particle.vx = Math.max(-2, Math.min(2, particle.vx));
        particle.vy = Math.max(-2, Math.min(2, particle.vy));
      }

      // Aplicar fricción
      particle.vx *= 0.98;
      particle.vy *= 0.98;

      // Actualizar posición
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Rebotar en los bordes
      if (particle.x < 0 || particle.x > this.canvas.width) {
        particle.vx *= -0.8;
        particle.x = Math.max(0, Math.min(this.canvas.width, particle.x));
      }
      if (particle.y < 0 || particle.y > this.canvas.height) {
        particle.vy *= -0.8;
        particle.y = Math.max(0, Math.min(this.canvas.height, particle.y));
      }
    });

    // Dibujar conexiones entre partículas cercanas (solo una vez por par)
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const particle = this.particles[i];
        const otherParticle = this.particles[j];
        const dx = particle.x - otherParticle.x;
        const dy = particle.y - otherParticle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 100) {
          this.ctx.beginPath();
          this.ctx.moveTo(particle.x, particle.y);
          this.ctx.lineTo(otherParticle.x, otherParticle.y);
          this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * (1 - distance / 100)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    // Dibujar partículas
    this.particles.forEach(particle => {
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = particle.color;
      this.ctx.fill();
    });

    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  openContactLink(): void {
    // Aquí puedes agregar el enlace de contacto (Ko-fi, Discord, etc.)
    // Ejemplo: window.open('https://ko-fi.com/tu-usuario', '_blank');
    window.open('https://www.dipemol.me', '_blank');
  }
}
