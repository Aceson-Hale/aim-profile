document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.querySelector('#skills-toggle');
  const skillsList = document.querySelector('#skills-list');

  toggleButton.addEventListener('click', () => {
    skillsList.hidden = !skillsList.hidden;
    toggleButton.textContent = skillsList.hidden ? 'Show Skills' : 'Hide Skills';
    toggleButton.setAttribute('aria-expanded', String(!skillsList.hidden));
  });
});
