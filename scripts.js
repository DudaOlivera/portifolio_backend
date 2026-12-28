document.documentElement.classList.add('js');

const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelectorAll('.navbar a');
const sections = document.querySelectorAll('main section[id]');

// Menu mobile
function setMenu(open) {
    navbar.classList.toggle('active', open);
    menuIcon.classList.toggle('bx-x', open);
    menuIcon.classList.toggle('bx-menu', !open);
}
menuIcon.addEventListener('click', () => setMenu(!navbar.classList.contains('active')));
navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));

// Link ativo conforme a seção
window.addEventListener('scroll', () => {
    let current = null;
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
}, { passive: true });

// Fade ao rolar (com pequeno atraso escalonado nos cards)
const items = document.querySelectorAll('.fade');
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        const siblings = [...e.target.parentElement.children].filter(c => c.classList.contains('fade'));
        e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 4) * 0.08}s`;
        e.target.classList.add('show');
        io.unobserve(e.target);
        setTimeout(() => (e.target.style.transitionDelay = ''), 1200);
    });
}, { threshold: 0.15 });
items.forEach(el => io.observe(el));

// Nome digitado (digita, espera, apaga, repete)
const typed = document.querySelector('#typed');
if (typed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const text = typed.textContent.trim();
    let i = 0, deleting = false;
    const tick = () => {
        i += deleting ? -1 : 1;
        typed.textContent = text.slice(0, i);
        let delay = deleting ? 90 : 160;
        if (!deleting && i === text.length) { deleting = true; delay = 2200; }
        else if (deleting && i === 0) { deleting = false; delay = 600; }
        setTimeout(tick, delay);
    };
    typed.textContent = '';
    setTimeout(tick, 600);
}

// Projetos: ícone flutuante que segue o cursor
const preview = document.querySelector('.project-preview');
if (preview && matchMedia('(hover: hover)').matches) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;

    const loop = () => {
        x += (tx - x) * (reduce ? 1 : 0.15);
        y += (ty - y) * (reduce ? 1 : 0.15);
        preview.style.transform = `translate(${x}px, ${y}px)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : null;
    };
    const move = (e) => {
        tx = e.clientX + 24;
        ty = e.clientY - preview.offsetHeight / 2;
        if (!raf) raf = requestAnimationFrame(loop);
    };

    document.querySelectorAll('.project-row').forEach(row => {
        row.addEventListener('pointerenter', (e) => {
            if (!preview.classList.contains('show')) { move(e); x = tx; y = ty; }
            preview.classList.add('show');
        });
        row.addEventListener('pointermove', move);
        row.addEventListener('pointerleave', () => preview.classList.remove('show'));
    });
}

// Seletor de temas (as cores de cada tema ficam no style.css)
const THEMES = [
    ['dark', 'Escuro'], ['midnight', 'Meia-noite'], ['ocean', 'Oceano'], 
    ['sunset', 'Pôr do Sol'], ['coffee', 'Café'], ['lavender-dark', 'Lavanda Escuro'], ['light', 'Claro'], ['lavender', 'Lavanda'], ['rose', 'Rosa'],
];
const themeBtn = document.querySelector('#theme-btn');
const themePanel = document.querySelector('#theme-panel');
const themeList = themePanel.querySelector('.theme-list');

THEMES.forEach(([id, name], i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'theme-card';
    card.dataset.theme = id;
    card.style.setProperty('--i', i);
    card.innerHTML = `<span>${name}</span><span class="theme-dots"><span></span><span></span><span></span><span></span><span></span></span>`;
    card.addEventListener('click', () => applyTheme(id));
    themeList.appendChild(card);
});

function applyTheme(id) {
    document.documentElement.dataset.theme = id;
    localStorage.setItem('theme-v5', id);
    themeList.querySelectorAll('.theme-card').forEach(c => c.classList.toggle('active', c.dataset.theme === id));
}
function setPanel(open) {
    themePanel.classList.toggle('open', open);
    themeBtn.setAttribute('aria-expanded', String(open));
}
themeBtn.addEventListener('click', (e) => { e.stopPropagation(); setPanel(!themePanel.classList.contains('open')); });
themePanel.addEventListener('click', (e) => e.stopPropagation());
document.addEventListener('click', () => setPanel(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPanel(false); });

const saved = localStorage.getItem('theme-v5');
applyTheme(THEMES.some(([id]) => id === saved) ? saved : 'lavender-dark');

// Formulário de contato (envio por e-mail via Web3Forms)
const form = document.querySelector('#contact-form');
if (form) {
    const status = document.querySelector('#form-status');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        status.textContent = 'Enviando...';
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(form),
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error();
            form.reset();
            status.textContent = 'Mensagem enviada! Obrigada pelo contato.';
        } catch {
            status.textContent = 'Não foi possível enviar. Tente novamente ou use o e-mail ao lado.';
        } finally {
            btn.disabled = false;
        }
    });
}
