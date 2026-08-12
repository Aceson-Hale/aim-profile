// Apply the saved theme immediately (before paint) to avoid a flash of the wrong theme.
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark-theme');
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.getElementById('theme-toggle');

  const updateButtonLabel = () => {
    const isDark = document.documentElement.classList.contains('dark-theme');
    toggleButton.textContent = isDark ? '☀️ Light mode' : '🌙 Dark mode';
    toggleButton.setAttribute('aria-pressed', String(isDark));
  };

  updateButtonLabel();

  toggleButton.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark-theme');
    const isDark = document.documentElement.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateButtonLabel();
  });
});
