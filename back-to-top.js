document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('#back-to-top');
  const showThreshold = 300;

  window.addEventListener('scroll', () => {
    button.classList.toggle('visible', window.scrollY > showThreshold);
  });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
