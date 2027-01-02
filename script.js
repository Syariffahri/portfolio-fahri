/* ---------- Theme ---------- */
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    const root = document.documentElement;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const currentTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
    const syncTheme = () => {
        const theme = currentTheme();
        themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
        if (root.dataset.theme) {
            const color = theme === 'dark' ? '#131413' : '#FFFFFF';
            document.querySelectorAll('meta[name="theme-color"]').forEach(meta => { meta.content = color; });
        }
    };
    themeToggle.addEventListener('click', () => {
        root.dataset.theme = currentTheme() === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked */ }
        syncTheme();
    });
    systemDark.addEventListener('change', syncTheme);
    syncTheme();
}

/* ---------- Contact (EmailJS) ---------- */
if (typeof emailjs !== 'undefined') emailjs.init('vQQiPTdxWlyBZkO7y');
window.addEventListener('load', () => { if (typeof emailjs !== 'undefined') emailjs.init('vQQiPTdxWlyBZkO7y'); });

const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const setStatus = (message, isError = false) => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle('is-error', isError);
};
let lastSubmitTime = 0;
if (contactForm) {
    contactForm.addEventListener('submit', event => {
        event.preventDefault();
        const honeypot = document.getElementById('website');
        if (honeypot && honeypot.value.trim() !== '') return;
        if (typeof emailjs === 'undefined') {
            setStatus('The contact form is unavailable right now. Please message me on LinkedIn.', true);
            return;
        }
        const now = Date.now();
        if (now - lastSubmitTime < 30000) {
            setStatus(`Please wait ${Math.ceil((30000 - (now - lastSubmitTime)) / 1000)} seconds before sending another message.`, true);
            return;
        }
        const button = contactForm.querySelector('button');
        const originalText = button.innerHTML;
        button.disabled = true;
        button.textContent = 'Sending...';
        setStatus('');
        emailjs.send('service_e9j242k', 'template_fj1fvgx', {
            from_name: document.getElementById('name').value,
            from_email: document.getElementById('email').value,
            subject: document.getElementById('subject').value || 'Portfolio Contact',
            message: document.getElementById('message').value
        }).then(() => {
            lastSubmitTime = Date.now();
            button.innerHTML = originalText;
            button.disabled = false;
            contactForm.reset();
            setStatus('Message sent. Thank you, I will reply by email.');
        }).catch(() => {
            button.innerHTML = originalText;
            button.disabled = false;
            setStatus('Your message was not sent. Please try again or message me on LinkedIn.', true);
        });
    });
}
