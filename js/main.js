let ajustarPanelMusicaConFooter = () => {};

function mostrar(id, elemento) {
    const menuLinks = document.getElementById('menu-links');
    if (menuLinks) {
        menuLinks.classList.remove('abierto');
    }

    const objetivo = document.getElementById(id);
    if (!objetivo || !objetivo.classList.contains('seccion')) {
        return false;
    }

    document.querySelectorAll('.seccion').forEach(s => {
        s.style.display = 'none';
    });
    objetivo.style.display = 'flex';

    document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
    const enlaceActivo = elemento || document.querySelector(`nav a[href="#${id}"]`);
    if (enlaceActivo) {
        enlaceActivo.classList.add('active');
    }

    history.replaceState(null, '', `#${id}`);
    window.requestAnimationFrame(() => ajustarPanelMusicaConFooter());
    return false;
}

function toggleMenu() {
    const menuLinks = document.getElementById('menu-links');
    if (menuLinks) {
        menuLinks.classList.toggle('abierto');
    }
}

function formatearTiempo(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return '0:00';
    const mins = Math.floor(segundos / 60);
    const secs = Math.floor(segundos % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function iniciarReproductor() {
    const musica = document.getElementById('musica');
    const panelMusica = document.getElementById('panel-musica');
    const footer = document.querySelector('footer');
    const discoMusica = document.getElementById('disco-musica');
    const btnMusica = document.getElementById('btn-musica');
    const btnMin = document.getElementById('btn-musica-min');
    const iconoMin = document.getElementById('icono-musica-min');
    const iconoMusica = document.getElementById('icono-musica');
    const estadoMusica = document.getElementById('estado-musica');
    const barraProgreso = document.getElementById('barra-progreso');
    const tiempoActual = document.getElementById('tiempo-actual');
    const tiempoTotal = document.getElementById('tiempo-total');
    const barraVolumen = document.getElementById('barra-volumen');
    const btnMute = document.getElementById('btn-mute');
    const iconoVolumen = document.getElementById('icono-volumen');

    if (!musica || !panelMusica) return;

    let volumenGuardado = 0.3;
    try {
        const saved = parseFloat(localStorage.getItem('pvz2r_volumen'));
        if (Number.isFinite(saved) && saved >= 0 && saved <= 1) {
            volumenGuardado = saved;
        }
    } catch {
        // Ignorar errores de almacenamiento
    }
    musica.volume = volumenGuardado;

    let ultimoVolumenActivo = volumenGuardado > 0 ? volumenGuardado : 0.3;
    let buscandoProgreso = false;
    let usuarioCambioMin = false;

    const setMinimizado = (minimizado) => {
        panelMusica.classList.toggle('minimizado', minimizado);
        if (btnMin) {
            btnMin.setAttribute('aria-expanded', String(!minimizado));
            btnMin.setAttribute('aria-label', minimizado ? 'Expandir reproductor' : 'Minimizar reproductor');
            btnMin.title = minimizado ? 'Expandir reproductor' : 'Minimizar reproductor';
        }
        if (iconoMin) {
            iconoMin.className = minimizado ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
        }
        window.requestAnimationFrame(() => ajustarPanelMusicaConFooter());
    };

    ajustarPanelMusicaConFooter = () => {
        if (!panelMusica || !footer) return;
        const esMovil = window.matchMedia('(max-width: 768px)').matches;
        if (!esMovil) {
            panelMusica.style.bottom = '20px';
            panelMusica.style.left = 'auto';
            panelMusica.style.right = '20px';
            panelMusica.style.transform = 'none';
            return;
        }
        const footerRect = footer.getBoundingClientRect();
        const solape = window.innerHeight - footerRect.top + 10;
        const extra = Math.max(0, solape);
        panelMusica.style.bottom = `${12 + extra}px`;
        panelMusica.style.left = 'auto';
        panelMusica.style.right = '12px';
        panelMusica.style.transform = 'none';
    };

    const actualizarUIReproduccion = (reproduciendo, estadoTexto) => {
        panelMusica.classList.toggle('reproduciendo', reproduciendo);
        if (discoMusica) discoMusica.classList.toggle('girando', reproduciendo);
        if (iconoMusica) iconoMusica.className = reproduciendo ? 'fas fa-pause' : 'fas fa-play';
        if (estadoMusica) {
            estadoMusica.textContent = estadoTexto || (reproduciendo ? 'Sonando ahora' : 'Pausada');
        }
    };

    const actualizarUIVolumen = () => {
        const vol = musica.muted ? 0 : musica.volume;
        if (barraVolumen) {
            barraVolumen.value = String(vol);
            barraVolumen.style.setProperty('--volumen', `${Math.round(vol * 100)}%`);
        }
        if (iconoVolumen) {
            if (vol === 0) {
                iconoVolumen.className = 'fas fa-volume-xmark';
            } else if (vol < 0.5) {
                iconoVolumen.className = 'fas fa-volume-low';
            } else {
                iconoVolumen.className = 'fas fa-volume-high';
            }
        }
    };

    const actualizarUIProgreso = () => {
        const duracion = musica.duration;
        const actual = musica.currentTime;
        if (tiempoActual) {
            tiempoActual.textContent = formatearTiempo(actual);
        }
        if (tiempoTotal) {
            tiempoTotal.textContent = formatearTiempo(duracion);
        }
        if (barraProgreso && !buscandoProgreso) {
            const porcentaje = Number.isFinite(duracion) && duracion > 0 ? (actual / duracion) * 100 : 0;
            barraProgreso.value = String(porcentaje);
            barraProgreso.style.setProperty('--progreso', `${porcentaje.toFixed(2)}%`);
        }
    };

    if (btnMusica) {
        btnMusica.addEventListener('click', async () => {
            if (musica.paused) {
                try {
                    await musica.play();
                    actualizarUIReproduccion(true);
                } catch {
                    actualizarUIReproduccion(false, 'Toca de nuevo');
                }
            } else {
                musica.pause();
                actualizarUIReproduccion(false);
            }
        });
    }

    if (btnMin) {
        btnMin.addEventListener('click', () => {
            usuarioCambioMin = true;
            setMinimizado(!panelMusica.classList.contains('minimizado'));
        });
    }

    if (discoMusica) {
        discoMusica.addEventListener('click', () => {
            if (panelMusica.classList.contains('minimizado')) {
                usuarioCambioMin = true;
                setMinimizado(false);
            }
        });
    }

    if (barraProgreso) {
        barraProgreso.addEventListener('input', () => {
            buscandoProgreso = true;
            const porcentaje = parseFloat(barraProgreso.value) || 0;
            barraProgreso.style.setProperty('--progreso', `${porcentaje}%`);
            if (Number.isFinite(musica.duration) && musica.duration > 0 && tiempoActual) {
                tiempoActual.textContent = formatearTiempo((porcentaje / 100) * musica.duration);
            }
        });

        barraProgreso.addEventListener('change', () => {
            if (Number.isFinite(musica.duration) && musica.duration > 0) {
                const porcentaje = parseFloat(barraProgreso.value) || 0;
                musica.currentTime = (porcentaje / 100) * musica.duration;
            }
            buscandoProgreso = false;
            actualizarUIProgreso();
        });
    }

    if (barraVolumen) {
        barraVolumen.addEventListener('input', () => {
            const nuevoVol = Math.min(1, Math.max(0, parseFloat(barraVolumen.value) || 0));
            musica.muted = nuevoVol === 0;
            musica.volume = nuevoVol;
            if (nuevoVol > 0) ultimoVolumenActivo = nuevoVol;
            try {
                localStorage.setItem('pvz2r_volumen', String(nuevoVol));
            } catch {
                // Ignorar errores de almacenamiento
            }
            actualizarUIVolumen();
        });
    }

    if (btnMute) {
        btnMute.addEventListener('click', () => {
            if (musica.muted || musica.volume === 0) {
                musica.muted = false;
                musica.volume = ultimoVolumenActivo > 0 ? ultimoVolumenActivo : 0.3;
            } else {
                ultimoVolumenActivo = musica.volume;
                musica.muted = true;
            }
            actualizarUIVolumen();
        });
    }

    musica.addEventListener('loadedmetadata', actualizarUIProgreso);
    musica.addEventListener('timeupdate', actualizarUIProgreso);
    musica.addEventListener('waiting', () => {
        if (!musica.paused) actualizarUIReproduccion(true, 'Cargando...');
    });
    musica.addEventListener('playing', () => actualizarUIReproduccion(true));
    musica.addEventListener('play', () => actualizarUIReproduccion(true));
    musica.addEventListener('pause', () => actualizarUIReproduccion(false));
    musica.addEventListener('error', () => actualizarUIReproduccion(false, 'No disponible'));

    actualizarUIVolumen();
    actualizarUIProgreso();
    actualizarUIReproduccion(!musica.paused);
    setMinimizado(window.matchMedia('(max-width: 768px)').matches);
    ajustarPanelMusicaConFooter();

    window.addEventListener('scroll', ajustarPanelMusicaConFooter, { passive: true });
    window.addEventListener('resize', () => {
        if (!usuarioCambioMin) {
            setMinimizado(window.matchMedia('(max-width: 768px)').matches);
        }
        ajustarPanelMusicaConFooter();
    });
}

function iniciarParticulasCursor() {
    const canvas = document.getElementById('cursor-particles');
    if (!canvas) return;

    const esEscritorio = () => window.innerWidth > 768;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paleta = [
        'rgba(200, 150, 255,', // Lavanda brillante
        'rgba(123, 47, 247,',  // Morado principal
        'rgba(160, 85, 255,',  // Violeta neón
        'rgba(235, 185, 65,'   // Dorado del tema
    ];

    let ancho = 0;
    let alto = 0;
    let dpr = 1;
    let rafId = null;
    let tick = 0;

    const cursor = { x: -100, y: -100, activo: false };
    const seguidor = { x: -100, y: -100, alpha: 0 };
    const particulas = [];
    let ultimoSpawnX = -100;
    let ultimoSpawnY = -100;

    const redimensionar = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        ancho = window.innerWidth;
        alto = window.innerHeight;
        canvas.width = Math.floor(ancho * dpr);
        canvas.height = Math.floor(alto * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!esEscritorio()) {
            particulas.length = 0;
            cursor.activo = false;
            seguidor.alpha = 0;
            ctx.clearRect(0, 0, ancho, alto);
        }
    };

    const crearParticula = (x, y, vx, vy) => {
        if (particulas.length >= 50) particulas.shift();
        const esDorada = Math.random() < 0.28;
        const color = esDorada ? paleta[3] : paleta[Math.floor(Math.random() * 3)];
        particulas.push({
            x,
            y,
            vx: vx * 0.12 + (Math.random() - 0.5) * 1.1,
            vy: vy * 0.12 + (Math.random() - 0.5) * 1.1 - 0.2,
            radio: Math.random() * 2.8 + 2.2,
            vida: 1,
            decaimiento: Math.random() * 0.018 + 0.018,
            color
        });
    };

    const animar = () => {
        tick += 0.08;
        ctx.clearRect(0, 0, ancho, alto);

        if (cursor.activo) {
            seguidor.x += (cursor.x - seguidor.x) * 0.15;
            seguidor.y += (cursor.y - seguidor.y) * 0.15;
            seguidor.alpha += (1 - seguidor.alpha) * 0.2;
        } else {
            seguidor.alpha *= 0.88;
        }

        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.96;
            p.vy *= 0.96;
            p.vida -= p.decaimiento;

            if (p.vida <= 0) {
                particulas.splice(i, 1);
                continue;
            }

            const radioActual = p.radio * (0.35 + p.vida * 0.65);
            ctx.beginPath();
            ctx.fillStyle = `${p.color} ${(p.vida * 0.85).toFixed(3)})`;
            ctx.arc(p.x, p.y, radioActual, 0, Math.PI * 2);
            ctx.fill();
        }

        if (seguidor.alpha > 0.02) {
            const pulso = 1 + Math.sin(tick) * 0.08;
            const radioHalo = 26 * pulso;

            const halo = ctx.createRadialGradient(
                seguidor.x, seguidor.y, 0,
                seguidor.x, seguidor.y, radioHalo
            );
            halo.addColorStop(0, `rgba(235, 200, 255, ${(0.85 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(0.35, `rgba(123, 47, 247, ${(0.55 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(0.7, `rgba(160, 120, 0, ${(0.22 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(123, 47, 247, 0)');

            ctx.beginPath();
            ctx.fillStyle = halo;
            ctx.arc(seguidor.x, seguidor.y, radioHalo, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 244, 214, ${(0.95 * seguidor.alpha).toFixed(3)})`;
            ctx.arc(seguidor.x, seguidor.y, 4.2, 0, Math.PI * 2);
            ctx.fill();
        }

        const distanciaSeguidor = Math.hypot(cursor.x - seguidor.x, cursor.y - seguidor.y);
        const sigueActivo = particulas.length > 0 || (cursor.activo && (distanciaSeguidor > 0.3 || seguidor.alpha < 0.98)) || (!cursor.activo && seguidor.alpha > 0.02);

        if (sigueActivo) {
            rafId = window.requestAnimationFrame(animar);
        } else {
            rafId = null;
        }
    };

    const asegurarAnimacion = () => {
        if (!rafId) {
            rafId = window.requestAnimationFrame(animar);
        }
    };

    redimensionar();
    window.addEventListener('resize', redimensionar);

    const manejarMovimiento = (e) => {
        if (e.pointerType === 'touch' || !esEscritorio()) return;

        if (!cursor.activo) {
            seguidor.x = e.clientX;
            seguidor.y = e.clientY;
            ultimoSpawnX = e.clientX;
            ultimoSpawnY = e.clientY;
        }

        const dx = e.clientX - cursor.x;
        const dy = e.clientY - cursor.y;
        cursor.x = e.clientX;
        cursor.y = e.clientY;
        cursor.activo = true;

        const distDesdeSpawn = Math.hypot(e.clientX - ultimoSpawnX, e.clientY - ultimoSpawnY);
        if (distDesdeSpawn >= 4) {
            crearParticula(seguidor.x, seguidor.y, dx, dy);
            ultimoSpawnX = e.clientX;
            ultimoSpawnY = e.clientY;
        }

        asegurarAnimacion();
    };

    window.addEventListener('pointermove', manejarMovimiento, { passive: true });
    window.addEventListener('mousemove', manejarMovimiento, { passive: true });

    document.addEventListener('mouseleave', () => {
        cursor.activo = false;
        asegurarAnimacion();
    });

    window.addEventListener('blur', () => {
        cursor.activo = false;
        asegurarAnimacion();
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)?.classList.contains('seccion')) {
        const enlace = document.querySelector(`nav a[href="#${hash}"], nav a[onclick*="${hash}"]`);
        mostrar(hash, enlace);
    }

    iniciarReproductor();
    iniciarParticulasCursor();
});
