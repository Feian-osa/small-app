const canvas = document.getElementById('moodCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 900;
canvas.height = 500;

let animationId = null;
let currentMood = 'happy';
let isDragging = false;
let lastX = 0, lastY = 0;

// Popup elements
const popupOverlay = document.getElementById('popupOverlay');
const popupMessage = document.getElementById('popupMessage');
const popupText = document.getElementById('popupText');
const popupEmoji = document.getElementById('popupEmoji');
const popupCloseBtn = document.getElementById('popupCloseBtn');

let popupTimeout = null;

// Show popup with compliment
function showPopupCompliment(compliment, mood) {
    // Clear any existing timeout
    if (popupTimeout) {
        clearTimeout(popupTimeout);
    }
    
    // Reset animation class
    popupMessage.classList.remove('exit');
    
    // Set emoji based on mood
    const moodEmojis = {
        happy: '😊✨🌟',
        calm: '🌊🍃🧘',
        angry: '🔥💪⚡',
        energetic: '⚡🚀💪',
        sad: '💙🌧️🌟',
        excited: '🎉🚀💫'
    };
    popupEmoji.textContent = moodEmojis[mood] || '✨';
    
    // Set compliment text
    popupText.textContent = compliment;
    
    // Show popup
    popupOverlay.classList.add('active');
    
    // Create confetti effect
    createConfetti();
    
    // Auto-hide after 3 seconds
    popupTimeout = setTimeout(() => {
        hidePopup();
    }, 3000);
}

function hidePopup() {
    popupMessage.classList.add('exit');
    setTimeout(() => {
        popupOverlay.classList.remove('active');
        popupMessage.classList.remove('exit');
    }, 300);
}

function createConfetti() {
    const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
    const confettiCount = 100;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.width = Math.random() * 8 + 4 + 'px';
        confetti.style.height = Math.random() * 8 + 4 + 'px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.animationDuration = Math.random() * 2 + 2 + 's';
        document.body.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}

// Particle System with longer lifetime
class Particle {
    constructor(x, y, mood, velocityX = null, velocityY = null) {
        this.x = x;
        this.y = y;
        this.mood = mood;
        this.life = 1.0;
        this.decay = 0.003 + Math.random() * 0.005;
        this.size = 4 + Math.random() * 10;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        
        switch(mood) {
            case 'happy':
                this.vx = velocityX || (Math.random() - 0.5) * 3;
                this.vy = velocityY || (Math.random() - 0.5) * 3 - 1.5;
                this.color = `hsl(${40 + Math.random() * 40}, 75%, 65%)`;
                this.shape = 'star';
                break;
            case 'calm':
                this.vx = velocityX || (Math.random() - 0.5) * 1;
                this.vy = velocityY || (Math.random() - 0.5) * 1;
                this.color = `hsl(${200 + Math.random() * 30}, 65%, 70%)`;
                this.shape = 'square';
                break;
            case 'angry':
                this.vx = velocityX || (Math.random() - 0.5) * 5;
                this.vy = velocityY || (Math.random() - 0.5) * 5 - 2;
                this.color = `hsl(${0 + Math.random() * 20}, 85%, 60%)`;
                this.shape = 'triangle';
                break;
            case 'energetic':
                this.vx = velocityX || (Math.random() - 0.5) * 6;
                this.vy = velocityY || (Math.random() - 0.5) * 6 - 2;
                this.color = `hsl(${30 + Math.random() * 60}, 90%, 65%)`;
                this.shape = 'circle';
                break;
            case 'sad':
                this.vx = velocityX || (Math.random() - 0.5) * 0.8;
                this.vy = velocityY || (Math.random() - 0.5) * 0.8 - 0.5;
                this.color = `hsl(${210 + Math.random() * 30}, 55%, 65%)`;
                this.shape = 'drop';
                break;
            case 'excited':
                this.vx = velocityX || (Math.random() - 0.5) * 4;
                this.vy = velocityY || (Math.random() - 0.5) * 4 - 3;
                this.color = `hsl(${280 + Math.random() * 80}, 85%, 70%)`;
                this.shape = 'sparkle';
                break;
            default:
                this.vx = velocityX || (Math.random() - 0.5) * 3;
                this.vy = velocityY || (Math.random() - 0.5) * 3;
                this.color = `hsl(${Math.random() * 360}, 75%, 65%)`;
                this.shape = 'circle';
        }
        
        this.gravity = 0.15;
        this.friction = 0.98;
        this.trail = [];
    }
    
    update() {
        this.vx *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.rotation += this.rotationSpeed;
        
        if (Math.random() < 0.3) {
            this.trail.push({x: this.x, y: this.y, life: 0.5});
            if (this.trail.length > 3) this.trail.shift();
        }
        
        return this.life > 0;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life * 0.8;
        ctx.fillStyle = this.color;
        
        this.trail.forEach((t, i) => {
            ctx.globalAlpha = t.life * 0.3;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            t.life -= 0.1;
        });
        
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        switch(this.shape) {
            case 'star':
                ctx.beginPath();
                for(let i = 0; i < 5; i++) {
                    const angle = (i * 72 - 90) * Math.PI / 180;
                    const x2 = Math.cos(angle) * this.size;
                    const y2 = Math.sin(angle) * this.size;
                    if(i === 0) ctx.moveTo(x2, y2);
                    else ctx.lineTo(x2, y2);
                    
                    const innerAngle = ((i * 72) - 54) * Math.PI / 180;
                    const x3 = Math.cos(innerAngle) * this.size * 0.4;
                    const y3 = Math.sin(innerAngle) * this.size * 0.4;
                    ctx.lineTo(x3, y3);
                }
                ctx.fill();
                break;
                
            case 'square':
                ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
                break;
                
            case 'triangle':
                ctx.beginPath();
                for(let i = 0; i < 3; i++) {
                    const angle = (i * 120) * Math.PI / 180;
                    const x2 = Math.cos(angle) * this.size;
                    const y2 = Math.sin(angle) * this.size;
                    if(i === 0) ctx.moveTo(x2, y2);
                    else ctx.lineTo(x2, y2);
                }
                ctx.fill();
                break;
                
            case 'drop':
                ctx.beginPath();
                ctx.moveTo(0, -this.size/2);
                ctx.quadraticCurveTo(this.size/2, 0, 0, this.size/2);
                ctx.quadraticCurveTo(-this.size/2, 0, 0, -this.size/2);
                ctx.fill();
                break;
                
            case 'sparkle':
                ctx.beginPath();
                for(let i = 0; i < 4; i++) {
                    const angle = (i * 90) * Math.PI / 180;
                    const x2 = Math.cos(angle) * this.size;
                    const y2 = Math.sin(angle) * this.size;
                    if(i === 0) ctx.moveTo(x2, y2);
                    else ctx.lineTo(x2, y2);
                }
                ctx.fill();
                break;
                
            default:
                ctx.beginPath();
                ctx.arc(0, 0, this.size/2, 0, Math.PI * 2);
                ctx.fill();
        }
        
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 1500;
    }
    
    addParticles(x, y, count, mood) {
        for(let i = 0; i < count; i++) {
            if(this.particles.length < this.maxParticles) {
                this.particles.push(new Particle(x, y, mood));
            }
        }
    }
    
    addContinuousParticles(x, y, mood) {
        if(this.particles.length < this.maxParticles) {
            const count = Math.floor(Math.random() * 4) + 2;
            for(let i = 0; i < count; i++) {
                const offsetX = (Math.random() - 0.5) * 8;
                const offsetY = (Math.random() - 0.5) * 8;
                this.particles.push(new Particle(x + offsetX, y + offsetY, mood));
            }
        }
    }
    
    addExplosion(x, y, mood) {
        const explosionCount = 40;
        for(let i = 0; i < explosionCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 10 + 4;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            if(this.particles.length < this.maxParticles) {
                this.particles.push(new Particle(x, y, mood, vx, vy));
            }
        }
    }
    
    update() {
        this.particles = this.particles.filter(particle => particle.update());
    }
    
    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }
    
    clear() {
        this.particles = [];
    }
    
    getCount() {
        return this.particles.length;
    }
}

const particleSystem = new ParticleSystem();

// Drawing functions for each mood
const drawings = {
    happy: (ctx, width, height, time) => {
        ctx.fillStyle = '#FFF9E6';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 20; i++) {
            const x = (i * 45 + time * 2) % (width + 60) - 30;
            const y = height/2 + Math.sin(time * 0.003 + i) * 50;
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${i * 36 + time}, 70%, 60%, 0.3)`;
            ctx.fill();
        }
        
        for (let i = 0; i < 5; i++) {
            const x = width/5 * i + 90;
            const y = height/2 + 40;
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI * 2);
            ctx.fillStyle = '#FFD966';
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(x-8, y-5, 2.5, 0, Math.PI * 2);
            ctx.arc(x+8, y-5, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y+5, 12, 0.1, Math.PI - 0.1);
            ctx.stroke();
        }
    },
    calm: (ctx, width, height, time) => {
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            const y = height/2 + Math.sin(time * 0.002 + i) * 25 + i * 25;
            ctx.moveTo(0, y);
            for (let x = 0; x <= width; x += 20) {
                ctx.lineTo(x, y + Math.sin(x * 0.01 + time * 0.003) * 12);
            }
            ctx.strokeStyle = `rgba(100, 150, 200, ${0.3 + i * 0.1})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
    },
    angry: (ctx, width, height, time) => {
        ctx.fillStyle = '#FFE5E5';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            let x = (i * 112 + time) % (width + 100) - 50;
            ctx.moveTo(x, 0);
            for (let y = 0; y <= height; y += 35) {
                x += (Math.sin(y * 0.05 + time * 0.01) * 25);
                ctx.lineTo(x, y);
            }
            ctx.strokeStyle = `rgba(200, 50, 50, ${0.5 + Math.sin(time * 0.01) * 0.3})`;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
    },
    energetic: (ctx, width, height, time) => {
        ctx.fillStyle = '#FFF0E0';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(width/2, height/2, 60 + i * 35 + Math.sin(time * 0.01) * 15, 0, Math.PI * 2);
            ctx.strokeStyle = `hsl(${time * 0.5 + i * 120}, 80%, 60%)`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        for (let i = 0; i < 12; i++) {
            const angle = (i * 30 + time * 0.5) * Math.PI / 180;
            const x1 = width/2;
            const y1 = height/2;
            const x2 = width/2 + Math.cos(angle) * 150;
            const y2 = height/2 + Math.sin(angle) * 150;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `hsla(${angle * 50 + time}, 80%, 60%, 0.3)`;
            ctx.stroke();
        }
    },
    sad: (ctx, width, height, time) => {
        ctx.fillStyle = '#E6E6FA';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 80; i++) {
            const x = (i * 11.25) % width;
            const y = (time * 0.1 + i * 5) % height;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 2, y + 8);
            ctx.strokeStyle = '#8A9BAB';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    },
    excited: (ctx, width, height, time) => {
        ctx.fillStyle = '#FFF4E6';
        ctx.fillRect(0, 0, width, height);
        
        for (let i = 0; i < 40; i++) {
            const x = (i * 22.5 + time) % width;
            const y = (i * 12.5 + time * 0.3) % height;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(time * 0.01 + i);
            ctx.fillStyle = `hsl(${i * 9 + time}, 80%, 65%)`;
            ctx.beginPath();
            for (let j = 0; j < 4; j++) {
                const angle = (j * 90) * Math.PI / 180;
                const x2 = Math.cos(angle) * 5;
                const y2 = Math.sin(angle) * 5;
                if(j === 0) ctx.moveTo(x2, y2);
                else ctx.lineTo(x2, y2);
            }
            ctx.fill();
            ctx.restore();
        }
    }
};

let animationTime = 0;

function animateBackground() {
    if (drawings[currentMood]) {
        drawings[currentMood](ctx, canvas.width, canvas.height, animationTime);
        particleSystem.draw(ctx);
        animationTime += 5;
        animationId = requestAnimationFrame(animateBackground);
    }
}

// Compliment database
const compliments = {
    happy: [
        "🌟 Your smile could light up the entire universe!",
        "🌈 You radiate joy like sunshine on a summer day!",
        "🎉 Your happiness is contagious - keep spreading it!",
        "✨ You're doing amazing, and don't you forget it!",
        "💫 Your positive energy makes the world better!"
    ],
    calm: [
        "🌊 Like the ocean, your presence brings peace to all.",
        "🍃 Your calm spirit is a gift to everyone around you.",
        "🧘 You handle life with grace and serenity.",
        "🌸 Your peaceful nature creates harmony wherever you go.",
        "💙 In a chaotic world, you are a calm harbor."
    ],
    angry: [
        "🔥 Your passion shows you deeply care - channel it wisely!",
        "💪 Your strength in tough moments is inspiring!",
        "⚡ Even storms pass - you'll find your peace again.",
        "🎯 Your determination will move mountains!",
        "🌟 Turn that fire into fuel for greatness!"
    ],
    energetic: [
        "⚡ Your energy could power a whole city!",
        "🚀 You're unstoppable when you set your mind to something!",
        "💪 Your vitality is absolutely electrifying!",
        "🎯 Nothing can slow you down - you're on fire!",
        "🌟 Your enthusiasm makes everything more fun!"
    ],
    sad: [
        "🌧️ Rainbows come after rain - your brighter days are ahead.",
        "💙 It's okay not to be okay - you're still amazing.",
        "🌟 Your feelings are valid, and you are strong enough.",
        "🌱 Even in darkness, you continue to grow.",
        "💫 This moment doesn't define you - better days are coming."
    ],
    excited: [
        "🎉 Your excitement is absolutely infectious!",
        "🚀 Something amazing is coming your way!",
        "💫 Your enthusiasm lights up the room!",
        "🌟 Your energy is creating amazing opportunities!",
        "🎊 Keep that excitement - it's your superpower!"
    ]
};

function getRandomCompliment(mood) {
    const moodCompliments = compliments[mood];
    return moodCompliments[Math.floor(Math.random() * moodCompliments.length)];
}

function updateCompliment(mood) {
    const compliment = getRandomCompliment(mood);
    const complimentText = document.getElementById('complimentText');
    complimentText.textContent = compliment;
    complimentText.style.animation = 'none';
    setTimeout(() => {
        complimentText.style.animation = 'fadeIn 0.5s ease';
    }, 10);
    
    // Show popup with the compliment
    showPopupCompliment(compliment, mood);
}

function setMood(mood) {
    currentMood = mood;
    updateCompliment(mood);
    
    const btn = document.querySelector(`[data-mood="${mood}"]`);
    btn.classList.add('active-mood');
    setTimeout(() => btn.classList.remove('active-mood'), 300);
    
    particleSystem.addExplosion(canvas.width/2, canvas.height/2, mood);
}

// Continuous particle generation
function handleContinuousParticles(e) {
    if (!isDragging) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    
    if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
        e.preventDefault();
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    let x = (clientX - rect.left) * scaleX;
    let y = (clientY - rect.top) * scaleY;
    
    x = Math.min(Math.max(x, 0), canvas.width);
    y = Math.min(Math.max(y, 0), canvas.height);
    
    const dx = x - lastX;
    const dy = y - lastY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    const particleCount = Math.min(Math.floor(distance / 2) + 2, 8);
    
    for (let i = 0; i < particleCount; i++) {
        const offsetX = (Math.random() - 0.5) * 6;
        const offsetY = (Math.random() - 0.5) * 6;
        particleSystem.addContinuousParticles(x + offsetX, y + offsetY, currentMood);
    }
    
    lastX = x;
    lastY = y;
}

function startDrag(e) {
    isDragging = true;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    
    if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
        e.preventDefault();
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    lastX = (clientX - rect.left) * scaleX;
    lastY = (clientY - rect.top) * scaleY;
    lastX = Math.min(Math.max(lastX, 0), canvas.width);
    lastY = Math.min(Math.max(lastY, 0), canvas.height);
    
    particleSystem.addParticles(lastX, lastY, 8, currentMood);
}

function duringDrag(e) {
    if (isDragging) {
        handleContinuousParticles(e);
    }
}

function endDrag() {
    isDragging = false;
}

// Event Listeners
canvas.addEventListener('mousedown', startDrag);
canvas.addEventListener('mousemove', duringDrag);
canvas.addEventListener('mouseup', endDrag);
canvas.addEventListener('mouseleave', endDrag);

canvas.addEventListener('touchstart', startDrag);
canvas.addEventListener('touchmove', duringDrag);
canvas.addEventListener('touchend', endDrag);
canvas.addEventListener('touchcancel', endDrag);

// Close popup on click
popupCloseBtn.addEventListener('click', hidePopup);
popupOverlay.addEventListener('click', (e) => {
    if (e.target === popupOverlay) {
        hidePopup();
    }
});

// Mood buttons
document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const mood = btn.dataset.mood;
        setMood(mood);
    });
});

// Control buttons
document.getElementById('clearParticlesBtn').addEventListener('click', () => {
    particleSystem.clear();
});

document.getElementById('explodeParticlesBtn').addEventListener('click', () => {
    for(let i = 0; i < 15; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particleSystem.addExplosion(x, y, currentMood);
    }
});

document.getElementById('moreParticlesBtn').addEventListener('click', () => {
    for(let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particleSystem.addParticles(x, y, 3, currentMood);
    }
});

document.getElementById('newComplimentBtn').addEventListener('click', () => {
    updateCompliment(currentMood);
});

// Share functionality
function shareOnTwitter() {
    const compliment = document.getElementById('complimentText').textContent;
    const text = `🎨 Just tried Mood Painter & Compliment Genie with POPUP COMPLIMENTS! ${compliment} Hold click & drag to create magical particle trails! Check it out on @Replit! #BuiltOnReplit #MoodPainter #InteractiveArt`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
}

function shareOnLinkedIn() {
    const compliment = document.getElementById('complimentText').textContent;
    const text = `I built Mood Painter & Compliment Genie on Replit with an interactive particle system and beautiful popup compliments! ${compliment} Hold and drag to create particle trails while receiving uplifting messages. #BuiltOnReplit #WebDevelopment #CreativeCoding`;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&title=${encodeURIComponent(text)}`, '_blank');
}

document.getElementById('shareTwitterBtn').addEventListener('click', shareOnTwitter);
document.getElementById('shareLinkedInBtn').addEventListener('click', shareOnLinkedIn);

// Start animation
setMood('happy');
animateBackground();

// Resize handling
function handleResize() {
    const container = canvas.parentElement;
    const maxWidth = container.clientWidth - 20;
    if (maxWidth < canvas.width) {
        canvas.style.width = `${maxWidth}px`;
    } else {
        canvas.style.width = `${canvas.width}px`;
    }
}

window.addEventListener('resize', handleResize);
handleResize();

// Particle update loop
function updateParticles() {
    particleSystem.update();
    requestAnimationFrame(updateParticles);
}
updateParticles();
