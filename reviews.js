document.addEventListener('DOMContentLoaded', () => {
  const display = document.querySelector('#review-display');
  const prevButton = document.querySelector('#review-prev');
  const nextButton = document.querySelector('#review-next');
  const form = document.querySelector('#review-form');
  const authorInput = document.querySelector('#review-author');
  const quoteInput = document.querySelector('#review-quote');

  const reviews = [
    {
      quote: 'Aceson cut our RFI response time from days to hours. The whole field team noticed the difference immediately.',
      author: 'Jordan T., Project Manager',
    },
    {
      quote: 'The change order automation alone paid for itself in the first month. Our margins are finally visible in real time.',
      author: 'Priya S., Superintendent',
    },
    {
      quote: 'Practical, no-nonsense automation. He understood our workflow instead of forcing us into a generic tool.',
      author: 'Marcus L., General Contractor Owner',
    },
  ];

  let currentIndex = 0;

  function renderReview() {
    display.textContent = '';

    const quote = document.createElement('p');
    quote.textContent = `"${reviews[currentIndex].quote}"`;

    const author = document.createElement('cite');
    author.textContent = reviews[currentIndex].author;

    display.append(quote, author);
  }

  prevButton.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + reviews.length) % reviews.length;
    renderReview();
  });

  nextButton.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % reviews.length;
    renderReview();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    reviews.push({
      quote: quoteInput.value,
      author: authorInput.value,
    });

    currentIndex = reviews.length - 1;
    form.reset();
    renderReview();
  });

  renderReview();
});
