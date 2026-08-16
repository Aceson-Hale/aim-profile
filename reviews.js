document.addEventListener('DOMContentLoaded', () => {
  const reviewList = document.querySelector('#review-track');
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
