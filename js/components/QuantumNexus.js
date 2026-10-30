// =========================================================================
// --- QUANTUM LEXICON HOLOGRAPHIC NEXUS (ÇAĞIN ÖTESİNDE NÖRAL DİL MATRİSİ) ---
// =========================================================================

class QuantumNexus {
    static canvas = null;
    static ctx = null;
    static container = null;
    static animationId = null;
    static isRunning = false;
    static width = 0;
    static height = 0;
    static dpr = 1;

    // 3D Gyroscope & Holographic State
    static time = 0;
    static mouse = { x: 0, y: 0, targetX: 0, targetY: 0, isHovering: false };

    // 3D Lexical Particles (Neural Synapses)
    static particles = [];
    static words = [
        { text: "SYNAPSE", x: 0, y: 0, z: 0, phi: 0.3, theta: 0.8, color: "#5eead4" },
        { text: "HORIZON", x: 0, y: 0, z: 0, phi: 1.8, theta: 2.1, color: "#c4b5fd" },
        { text: "GENIUS",  x: 0, y: 0, z: 0, phi: 3.4, theta: 1.2, color: "#5eead4" },
        { text: "VOYAGE",  x: 0, y: 0, z: 0, phi: 4.6, theta: 2.7, color: "#fde68a" },
        { text: "FLUENT",  x: 0, y: 0, z: 0, phi: 5.7, theta: 0.5, color: "#5eead4" },
        { text: "INSIGHT", x: 0, y: 0, z: 0, phi: 2.5, theta: 4.1, color: "#c4b5fd" }
    ];

    // Shockwave Rings
    static shockwaves = [];
    static lastShockwaveTime = 0;

    /**
     * Bileşeni ilklendirir ve event listener'ları kurar
     */
    static init() {
        this.container = document.getElementById("quantumNexusContainer");
        this.canvas = document.getElementById("quantumNexusCanvas");
        if (!this.canvas || !this.container) return;

        this.ctx = this.canvas.getContext("2d");
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.initParticles(28);
        this.handleResize();

        window.addEventListener("resize", () => this.handleResize());

        // Etkileşimli dokunma ve fare kontrolü (3D Parallax Tilt)
        const updatePointer = (clientX, clientY) => {
            const rect = this.canvas.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
            const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
            this.mouse.targetX = Math.max(-1, Math.min(1, x));
            this.mouse.targetY = Math.max(-1, Math.min(1, y));
            this.mouse.isHovering = true;
        };

        this.container.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY));
        this.container.addEventListener("mouseleave", () => {
            this.mouse.targetX = 0;
            this.mouse.targetY = 0;
            this.mouse.isHovering = false;
        });

        this.container.addEventListener("touchstart", (e) => {
            if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        this.container.addEventListener("touchmove", (e) => {
            if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        this.container.addEventListener("touchend", () => {
            this.mouse.targetX = 0;
            this.mouse.targetY = 0;
        });

        this.resume();
    }

    static handleResize() {
        if (!this.canvas || !this.container) return;
        const rect = this.container.getBoundingClientRect();
        this.width = rect.width;
        this.height = Math.max(rect.height, 160);

        this.canvas.width = Math.floor(this.width * this.dpr);
        this.canvas.height = Math.floor(this.height * this.dpr);
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;

        if (this.ctx) {
            this.ctx.setTransform(1, 0, 0, 1, 0, 0);
            this.ctx.scale(this.dpr, this.dpr);
        }
    }

    static initParticles(count) {
        this.particles = [];
        for (let i = 0; i < count; i++) {
            const radius = 35 + Math.random() * 55;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            const speed = 0.004 + Math.random() * 0.008;

            this.particles.push({
                radius,
                theta,
                phi,
                speed,
                size: 1.5 + Math.random() * 2.5,
                color: Math.random() > 0.4 ? "#5eead4" : (Math.random() > 0.5 ? "#a78bfa" : "#fbbf24"),
                pulseOffset: Math.random() * Math.PI * 2
            });
        }
    }

    /**
     * 3D Noktayı 2D Ekrana İzdüşürür
     */
    static project(x, y, z, cx, cy, fov = 260) {
        const distance = fov / (fov + z);
        return {
            x: cx + x * distance,
            y: cy + y * distance,
            scale: distance,
            visible: distance > 0
        };
    }

    /**
     * Döngüyü başlatır (60 FPS GPU Canvas)
     */
    static resume() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.loop();
    }

    /**
     * Döngüyü duraklatır (Pillerden ve CPU'dan tasarruf)
     */
    static pause() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    static loop() {
        if (!this.isRunning) return;
        QuantumNexus.render();
        QuantumNexus.animationId = requestAnimationFrame(() => QuantumNexus.loop());
    }

    static render() {
        const ctx = this.ctx;
        if (!ctx || this.width <= 0 || this.height <= 0) return;

        this.time += 0.016;

        // Smooth Mouse / Touch Lerp
        this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
        this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;

        const cx = this.width / 2;
        const cy = this.height / 2 - 2;

        ctx.clearRect(0, 0, this.width, this.height);

        // 1. Arka Plan Holografik Enerji Alanı (Ambient Glow)
        const bgGlow = ctx.createRadialGradient(cx, cy, 5, cx, cy, 140);
        bgGlow.addColorStop(0, "rgba(45, 212, 191, 0.16)");
        bgGlow.addColorStop(0.45, "rgba(99, 102, 241, 0.08)");
        bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = bgGlow;
        ctx.fillRect(0, 0, this.width, this.height);

        // 2. Kuantum Şok Dalgası Üretimi (Shockwave ripples)
        if (this.time - this.lastShockwaveTime > 3.2) {
            this.shockwaves.push({ r: 8, maxR: 120, alpha: 0.7 });
            this.lastShockwaveTime = this.time;
        }

        // Şok dalgalarını çiz
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.r += 0.85;
            sw.alpha *= 0.978;

            ctx.save();
            ctx.beginPath();
            ctx.ellipse(cx, cy, sw.r, sw.r * 0.45, this.mouse.x * 0.2, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(94, 234, 212, ${sw.alpha * 0.4})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();

            if (sw.alpha < 0.03 || sw.r >= sw.maxR) {
                this.shockwaves.splice(i, 1);
            }
        }

        // 3. 3D Gyroscope Halkalarını Çiz (3 Bağımsız Dönen Halka)
        const tiltX = this.mouse.y * 0.45 + Math.sin(this.time * 0.6) * 0.15;
        const tiltY = this.mouse.x * 0.45 + this.time * 0.7;

        this.drawGyroRing(ctx, cx, cy, 74, tiltX, tiltY, "#2dd4bf", 0.7, [6, 8]);
        this.drawGyroRing(ctx, cx, cy, 54, tiltX * 1.3 + 0.8, -tiltY * 0.85, "#a78bfa", 0.65, [4, 6]);
        this.drawGyroRing(ctx, cx, cy, 36, -tiltX * 0.9 + 1.2, tiltY * 1.2, "#fbbf24", 0.6, [2, 4]);

        // 4. Parçacıklar & Nöral Sinaps Çizgileri (Neural Constellation)
        const projectedParticles = [];

        for (const p of this.particles) {
            p.theta += p.speed;
            p.phi += p.speed * 0.5;

            // Küresel koordinattan 3D Kartezyen koordinata
            let px = p.radius * Math.sin(p.phi) * Math.cos(p.theta);
            let py = p.radius * Math.sin(p.phi) * Math.sin(p.theta);
            let pz = p.radius * Math.cos(p.phi);

            // 3D Döndürme (Tilt & Mouse Etkileşimi)
            const cosX = Math.cos(tiltX);
            const sinX = Math.sin(tiltX);
            const y1 = py * cosX - pz * sinX;
            const z1 = py * sinX + pz * cosX;

            const cosY = Math.cos(tiltY * 0.5);
            const sinY = Math.sin(tiltY * 0.5);
            const x2 = px * cosY + z1 * sinY;
            const z2 = -px * sinY + z1 * cosY;

            const proj = this.project(x2, y1, z2, cx, cy);
            if (proj.visible) {
                projectedParticles.push({
                    ...proj,
                    z: z2,
                    color: p.color,
                    size: p.size * proj.scale,
                    alpha: Math.min(1, Math.max(0.2, (z2 + 80) / 160))
                });
            }
        }

        // Nöral Bağlantı Lazerleri (Synaptic laser filaments)
        for (let i = 0; i < projectedParticles.length; i++) {
            for (let j = i + 1; j < projectedParticles.length; j++) {
                const p1 = projectedParticles[i];
                const p2 = projectedParticles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < 1600) { // < 40px
                    const dist = Math.sqrt(distSq);
                    const lineAlpha = (1 - dist / 40) * 0.35 * Math.min(p1.alpha, p2.alpha);
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(94, 234, 212, ${lineAlpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }

        // Parçacıkları Çiz (Z-Order Sıralı)
        projectedParticles.sort((a, b) => a.z - b.z);
        for (const p of projectedParticles) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 6 * p.scale;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
            ctx.restore();
        }

        // 5. Yörüngede Süzülen Holografik Kelime Rünleri
        this.drawLexicalRunes(ctx, cx, cy, tiltX, tiltY);

        // 6. Merkezdeki Kuantum Tekilliği (Central Core Singularity)
        const corePulse = 1 + Math.sin(this.time * 4) * 0.12;
        const coreGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 14 * corePulse);
        coreGradient.addColorStop(0, "#ffffff");
        coreGradient.addColorStop(0.3, "rgba(56, 189, 248, 0.95)");
        coreGradient.addColorStop(0.7, "rgba(45, 212, 191, 0.6)");
        coreGradient.addColorStop(1, "rgba(45, 212, 191, 0)");

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 14 * corePulse, 0, Math.PI * 2);
        ctx.fillStyle = coreGradient;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16;
        ctx.fill();

        // Çekirdek ortasında mikroskopik parlak nokta
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();

        // 7. Alt Kısımda Siber Frekans Ekolayzır Dalgası (Audio / Phonetic Spectrum)
        this.drawPhoneticWave(ctx, this.width, this.height);
    }

    /**
     * 3D Döndürülmüş Elips / Halka Çizer
     */
    static drawGyroRing(ctx, cx, cy, radius, rotX, rotY, color, baseAlpha, dash) {
        ctx.save();
        ctx.beginPath();
        ctx.translate(cx, cy);
        ctx.rotate(rotY * 0.4);
        ctx.scale(1, Math.max(0.2, Math.cos(rotX)));

        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = baseAlpha * (0.7 + Math.sin(this.time * 2) * 0.2);
        ctx.lineWidth = 1.3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        if (dash) ctx.setLineDash(dash);
        ctx.stroke();

        // Halka üzerinde dönen enerji bilyesi
        const beadAngle = this.time * 1.4;
        const bx = Math.cos(beadAngle) * radius;
        const by = Math.sin(beadAngle) * radius;
        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.restore();
    }

    /**
     * 3D Holografik Kelime Rünlerini Yansıtır
     */
    static drawLexicalRunes(ctx, cx, cy, tiltX, tiltY) {
        ctx.font = "600 9px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = 0; i < this.words.length; i++) {
            const w = this.words[i];
            const orbitR = 88;
            const curTheta = w.theta + this.time * 0.22;
            const curPhi = w.phi + this.time * 0.12;

            let wx = orbitR * Math.sin(curPhi) * Math.cos(curTheta);
            let wy = orbitR * Math.sin(curPhi) * Math.sin(curTheta);
            let wz = orbitR * Math.cos(curPhi);

            // 3D Eksen Döndürme
            const cosX = Math.cos(tiltX);
            const sinX = Math.sin(tiltX);
            const y1 = wy * cosX - wz * sinX;
            const z1 = wy * sinX + wz * cosX;

            const cosY = Math.cos(tiltY * 0.4);
            const sinY = Math.sin(tiltY * 0.4);
            const x2 = wx * cosY + z1 * sinY;
            const z2 = -wx * sinY + z1 * cosY;

            const proj = this.project(x2, y1, z2, cx, cy);
            if (proj.visible) {
                const alpha = Math.min(1, Math.max(0.18, (z2 + 90) / 180));
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = w.color;
                ctx.shadowColor = w.color;
                ctx.shadowBlur = 7 * proj.scale;

                // Minik arka plan pill kutusu
                const textWidth = ctx.measureText(w.text).width + 8;
                ctx.fillStyle = "rgba(10, 24, 28, 0.65)";
                ctx.fillRect(proj.x - textWidth / 2, proj.y - 6.5, textWidth, 13);
                ctx.strokeStyle = `rgba(94, 234, 212, ${alpha * 0.4})`;
                ctx.lineWidth = 0.6;
                ctx.strokeRect(proj.x - textWidth / 2, proj.y - 6.5, textWidth, 13);

                ctx.fillStyle = w.color;
                ctx.fillText(w.text, proj.x, proj.y + 0.5);
                ctx.restore();
            }
        }
    }

    /**
     * Alt Kısımda Fonetik / Ses Frekans Dalgası
     */
    static drawPhoneticWave(ctx, w, h) {
        const bottomY = h - 14;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(12, bottomY);

        const segments = 40;
        const step = (w - 24) / segments;

        for (let i = 0; i <= segments; i++) {
            const x = 12 + i * step;
            const progress = i / segments;
            const envelope = Math.sin(progress * Math.PI); // Uçlarda sıfırlanır
            const wave1 = Math.sin(i * 0.35 + this.time * 4) * 4.5;
            const wave2 = Math.cos(i * 0.65 - this.time * 3) * 3;
            const y = bottomY + (wave1 + wave2) * envelope;
            ctx.lineTo(x, y);
        }

        ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.shadowColor = "#2dd4bf";
        ctx.shadowBlur = 6;
        ctx.stroke();

        ctx.restore();
    }
}

// Global Window Export
if (typeof window !== "undefined") {
    window.QuantumNexus = QuantumNexus;
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { QuantumNexus };
}

