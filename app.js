(() => {
  const pages = {
    home: { section: document.getElementById('page-home'), heading: 'home-heading', number: 1 },
    embrace: { section: document.getElementById('page-embrace'), heading: 'embrace-heading', number: 2 },
    letter: { section: document.getElementById('page-letter'), heading: 'letter-heading', number: 3 }
  };
  const form = document.getElementById('answer-form');
  const answer = document.getElementById('answer');
  const note = document.getElementById('answer-note');
  const progress = document.querySelector('.progress');
  const bars = [...document.querySelectorAll('.progress-bar')];
  const count = document.querySelector('.progress-count');
  let currentPage = 'home';
  let unlocked = false;
  let historyAvailable = false;
  let pendingAnswer;

  try {
    window.history.replaceState({ letterPage: 'home' }, '');
    historyAvailable = true;
  } catch (_) {
    // Page buttons still work when history is unavailable.
  }

  function showPage(page, record = true) {
    if (!pages[page] || (page !== 'home' && !unlocked)) return;
    currentPage = page;
    Object.entries(pages).forEach(([name, item]) => {
      item.section.hidden = name !== page;
    });

    const number = pages[page].number;
    progress.setAttribute('aria-label', `Page ${number} of 3`);
    bars.forEach((bar, index) => {
      bar.classList.toggle('is-current', index === number - 1);
      bar.classList.toggle('is-visited', index < number - 1);
    });
    count.innerHTML = `<strong>0${number}</strong> <i>/</i> 03`;

    if (record && historyAvailable) {
      try {
        window.history.pushState({ letterPage: page }, '');
      } catch (_) {
        historyAvailable = false;
      }
    }
    window.scrollTo(0, 0);
    document.getElementById(pages[page].heading).focus({ preventScroll: true });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    window.clearTimeout(pendingAnswer);
    if (answer.value.trim().toLowerCase() === 'rohan') {
      unlocked = true;
      answer.removeAttribute('aria-invalid');
      note.hidden = true;
      showPage('embrace');
      return;
    }
    answer.setAttribute('aria-invalid', 'true');
    note.hidden = false;
    answer.focus();
  });

  answer.addEventListener('input', () => {
    answer.removeAttribute('aria-invalid');
    window.clearTimeout(pendingAnswer);
    if (answer.value.trim().toLowerCase() === 'rohan') {
      pendingAnswer = window.setTimeout(() => form.requestSubmit(), 600);
    }
  });
  document.getElementById('read-letter').addEventListener('click', () => showPage('letter'));

  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => {
      if (historyAvailable && window.history.state?.letterPage === currentPage) {
        window.history.back();
      } else {
        showPage(button.dataset.go, false);
      }
    });
  });

  window.addEventListener('popstate', event => {
    const page = event.state?.letterPage || 'home';
    showPage(pages[page] && (page === 'home' || unlocked) ? page : 'home', false);
  });
})();
