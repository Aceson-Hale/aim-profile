document.addEventListener('DOMContentLoaded', () => {
  const countElement = document.getElementById('visitor-count');

  const previousCount = parseInt(localStorage.getItem('visitorCount'), 10) || 0;
  const newCount = previousCount + 1;

  localStorage.setItem('visitorCount', String(newCount));
  countElement.textContent = String(newCount);
});
