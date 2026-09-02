// ==========================================================================
// Theme toggle (every page)
// ==========================================================================

// Apply the saved theme immediately (before paint) to avoid a flash of the wrong theme.
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark-theme');
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.getElementById('theme-toggle');
  if (!toggleButton) return;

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

// ==========================================================================
// Visitor tally (counts every page visit; only displayed on the homepage)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const countElement = document.getElementById('visitor-count');

  const previousCount = parseInt(localStorage.getItem('visitorCount'), 10) || 0;
  const newCount = previousCount + 1;
  localStorage.setItem('visitorCount', String(newCount));

  if (countElement) {
    countElement.textContent = String(newCount);
  }
});

// ==========================================================================
// Skills show/hide toggle (skills page only)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const toggleButton = document.querySelector('#skills-toggle');
  const skillsList = document.querySelector('#skills-list');
  if (!toggleButton || !skillsList) return;

  toggleButton.addEventListener('click', () => {
    skillsList.hidden = !skillsList.hidden;
    toggleButton.textContent = skillsList.hidden ? 'Show Skills' : 'Hide Skills';
    toggleButton.setAttribute('aria-expanded', String(!skillsList.hidden));
  });
});

// ==========================================================================
// Back-to-top button (every page)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('#back-to-top');
  if (!button) return;

  const showThreshold = 300;

  window.addEventListener('scroll', () => {
    button.classList.toggle('visible', window.scrollY > showThreshold);
  });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// ==========================================================================
// Customer reviews: carousel, search/highlight, add-review form (homepage only)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const reviewList = document.querySelector('#review-track');
  if (!reviewList) return;

  const prevButton = document.querySelector('#review-prev');
  const nextButton = document.querySelector('#review-next');
  const searchInput = document.querySelector('#review-search-input');
  const countDisplay = document.querySelector('#review-count');
  const form = document.querySelector('#review-form');
  const authorInput = document.querySelector('#review-author');
  const quoteInput = document.querySelector('#review-quote');

  const defaultReviews = [
    {
      cite: 'Jordan T., Project Manager',
      text: 'Aceson cut our RFI response time from days to hours. The whole field team noticed the difference immediately.',
    },
    {
      cite: 'Priya S., Superintendent',
      text: 'The change order automation alone paid for itself in the first month. Our margins are finally visible in real time.',
    },
    {
      cite: 'Marcus L., General Contractor Owner',
      text: 'Practical, no-nonsense automation. He understood our workflow instead of forcing us into a generic tool.',
    },
    {
      cite: 'Dana R., Field Operations Lead',
      text: 'Onboarding took a single afternoon and the whole crew was already comfortable by the next site walk.',
    },
    {
      cite: 'Wes H., Chief Estimator',
      text: 'Finally a tool that speaks construction, not generic SaaS. Estimating turnaround improved almost overnight.',
    },
  ];

  function isValidReview(review) {
    return review && typeof review.cite === 'string' && typeof review.text === 'string';
  }

  const storedReviews = JSON.parse(localStorage.getItem('reviews'));
  const reviews = Array.isArray(storedReviews) && storedReviews.every(isValidReview)
    ? storedReviews
    : defaultReviews;

  function getFilteredReviews(searchTerm) {
    if (!searchTerm) return reviews;
    const lowerTerm = searchTerm.toLowerCase();
    return reviews.filter((review) => review.text.toLowerCase().includes(lowerTerm));
  }

  // Builds "...text with <mark>matches</mark> highlighted..." as real DOM nodes (not innerHTML),
  // since review text can come from user input via the form.
  function buildHighlightedText(text, searchTerm) {
    const fragment = document.createDocumentFragment();

    if (!searchTerm) {
      fragment.append(text);
      return fragment;
    }

    const lowerText = text.toLowerCase();
    const lowerTerm = searchTerm.toLowerCase();
    let cursor = 0;
    let matchIndex = lowerText.indexOf(lowerTerm, cursor);

    while (matchIndex !== -1) {
      fragment.append(text.slice(cursor, matchIndex));

      const mark = document.createElement('mark');
      mark.textContent = text.slice(matchIndex, matchIndex + searchTerm.length);
      fragment.append(mark);

      cursor = matchIndex + searchTerm.length;
      matchIndex = lowerText.indexOf(lowerTerm, cursor);
    }

    fragment.append(text.slice(cursor));
    return fragment;
  }

  function renderReviews() {
    const searchTerm = searchInput.value.trim();
    const filteredReviews = getFilteredReviews(searchTerm);

    reviewList.textContent = '';

    filteredReviews.forEach((review) => {
      const card = document.createElement('li');
      card.className = 'review-card';

      const text = document.createElement('p');
      text.append('"', buildHighlightedText(review.text, searchTerm), '"');

      const cite = document.createElement('cite');
      cite.textContent = review.cite;

      card.append(text, cite);
      reviewList.append(card);
    });

    countDisplay.textContent = searchTerm
      ? `${filteredReviews.length} of ${reviews.length} reviews relevant to search`
      : '';
  }

  function getStepSize() {
    const firstCard = reviewList.firstElementChild;
    if (!firstCard) return 0;
    const gap = parseFloat(getComputedStyle(reviewList).columnGap || '0');
    return firstCard.getBoundingClientRect().width + gap;
  }

  function slideNext() {
    if (!reviewList.firstElementChild) return;

    const step = getStepSize();
    reviewList.style.transform = `translateX(-${step}px)`;

    reviewList.addEventListener('transitionend', function handler() {
      reviewList.removeEventListener('transitionend', handler);
      reviewList.append(reviewList.firstElementChild);
      reviewList.style.transition = 'none';
      reviewList.style.transform = 'translateX(0)';
      reviewList.offsetHeight; // force reflow so the reset applies before re-enabling the transition
      reviewList.style.transition = '';
    }, { once: true });
  }

  function slidePrev() {
    if (!reviewList.lastElementChild) return;

    const step = getStepSize();
    reviewList.prepend(reviewList.lastElementChild);
    reviewList.style.transition = 'none';
    reviewList.style.transform = `translateX(-${step}px)`;
    reviewList.offsetHeight; // force reflow before animating in
    reviewList.style.transition = '';
    reviewList.style.transform = 'translateX(0)';
  }

  prevButton.addEventListener('click', slidePrev);
  nextButton.addEventListener('click', slideNext);

  searchInput.addEventListener('input', () => {
    renderReviews();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const newReview = {
      cite: authorInput.value,
      text: quoteInput.value,
    };

    reviews.push(newReview);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    form.reset();
    renderReviews();

    // bring the new review into the visible slots, but only if it's actually part of the current (filtered) view
    const searchTerm = searchInput.value.trim();
    const newReviewVisible = !searchTerm || newReview.text.toLowerCase().includes(searchTerm.toLowerCase());
    if (newReviewVisible && reviewList.lastElementChild) {
      reviewList.prepend(reviewList.lastElementChild);
    }
  });

  renderReviews();
});

// ==========================================================================
// Pokémon lookup (pokemon page only)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const card = document.querySelector('#pokemon-card');
  if (!card) return;

  const form = document.querySelector('#pokemon-search-form');
  const searchInput = document.querySelector('#pokemon-search-input');

  function renderPokemonCard(pokemon) {
    card.textContent = '';
    card.classList.remove('pokemon-card-error');

    const img = document.createElement('img');
    img.className = 'pokemon-image';
    img.src = pokemon.image;
    img.alt = pokemon.name;

    const name = document.createElement('p');
    name.className = 'pokemon-name';
    name.textContent = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

    const stats = document.createElement('p');
    stats.className = 'pokemon-stats';
    stats.textContent = `HP: ${pokemon.hp} · Attack: ${pokemon.attack}`;

    card.append(img, name, stats);
  }

  function renderPokemonMessage(text) {
    card.textContent = '';
    card.classList.remove('pokemon-card-error');

    const message = document.createElement('p');
    message.textContent = text;
    card.append(message);
  }

  function renderPokemonError(name) {
    card.textContent = '';
    card.classList.add('pokemon-card-error');

    const message = document.createElement('p');
    message.textContent = `Couldn't find a Pokémon named "${name}".`;
    card.append(message);
  }

  async function loadPokemon(name) {
    renderPokemonMessage('Loading...');

    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
      if (!response.ok) throw new Error('Pokémon not found');

      const data = await response.json();

      const hpStat = data.stats.find((stat) => stat.stat.name === 'hp');
      const attackStat = data.stats.find((stat) => stat.stat.name === 'attack');
      const image = data.sprites.other?.['official-artwork']?.front_default || data.sprites.front_default;

      renderPokemonCard({
        name: data.name,
        hp: hpStat ? hpStat.base_stat : 'N/A',
        attack: attackStat ? attackStat.base_stat : 'N/A',
        image,
      });
    } catch (error) {
      renderPokemonError(name);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;
    loadPokemon(query);
  });

  loadPokemon('pikachu');
});

// ==========================================================================
// Scroll-in reveal (every page)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('main section');
  if (!sections.length) return;

  document.body.classList.add('reveal-ready');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  sections.forEach((section) => observer.observe(section));
});
