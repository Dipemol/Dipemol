import { Component, OnInit, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-Perfil',
  templateUrl: './perfil.component.html',
  standalone: false,
  styleUrl: './perfil.component.css',
})


export class PerfilComponent implements OnInit, AfterViewInit {
  private audio: HTMLAudioElement | null = null;
  private isAudioPlaying = false;

  ngOnInit(): void {
    this.initParallax();
    this.initAudio();
  }

  ngAfterViewInit(): void {
    this.initBackgroundOverlay();
  }

  openLink(url: string): void {
    window.open(url, '_blank');
  }

  private initParallax(): void {
    document.addEventListener("mousemove", this.parallax.bind(this));
  }

  private initAudio(): void {
    this.audio = document.getElementById('background-audio') as HTMLAudioElement;
    if (this.audio) {
      this.audio.volume = 0.1;
    }
  }

  toggleAudio(): void {
    if (!this.audio) return;

    if (this.isAudioPlaying) {
      this.audio.pause();
      this.isAudioPlaying = false;
      this.updateAudioIcon(false);
    } else {
      this.audio.play().then(() => {
        this.isAudioPlaying = true;
        this.updateAudioIcon(true);
      }).catch(error => {
        console.error('Error al reproducir audio:', error);
      });
    }
  }

  private updateAudioIcon(isPlaying: boolean): void {
    const icon = document.getElementById('audio-icon') as HTMLImageElement;
    if (icon) {
      if (isPlaying) {
        // Icono de play
        icon.src = '/images/herramienta-de-audio-con-altavoz.png';
      } else {
        // Icono de pausa
        icon.src = "/images/volumen.png";
      }
    }
  }

  private parallax(event: MouseEvent): void {
    // Efecto parallax para el fondo (parallax-bg)
    const bgElement = document.querySelector('#parallax-bg') as HTMLElement;
    if (bgElement) {
      const bgSpeed = 0.6;
      const bgX = (window.innerWidth - event.pageX * bgSpeed) / 100;
      const bgY = -(window.innerHeight - event.pageY * bgSpeed) / 100;

      const bgPos = bgElement.style.backgroundPosition = `${50 + bgX}% ${50 + bgY}%`;
      bgElement.style.setProperty('--bg-pos', bgPos);
    }

    // Efecto parallax para el contenido (dc)
    const dcElement = document.querySelector('#dc') as HTMLElement;
    if (dcElement) {
      const contentSpeed = 0.6;
      const contentX = -(window.innerWidth - event.pageX * contentSpeed) / 100;
      const contentY = -(window.innerHeight - event.pageY * contentSpeed) / 100;

      dcElement.style.transform = `translateX(${contentX}px) translateY(${contentY}px)`;
    }
  }

  private initBackgroundOverlay(): void {
    // La animación se maneja automáticamente con CSS
    setTimeout(() => {
      const overlay = document.getElementById('bg-overlay');
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
        console.log('Overlay removido del DOM después de la animación automática');
      }
    }, 3500); // 0.5s delay + 3s animación
  }

}
