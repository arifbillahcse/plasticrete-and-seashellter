import { mountRing } from './ring';

const button = document.querySelector('.menu');
const nav = document.querySelector('.site nav');

button?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', open);
});
nav?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        button.setAttribute('aria-expanded', 'false');
        button.focus();
    }
});

document.querySelectorAll('[data-ring]').forEach(mountRing);

// Move focus to the first problem, so keyboard and screen reader users land on it.
document.querySelector('[aria-invalid=true]')?.focus();
