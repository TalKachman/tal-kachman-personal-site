(() => {
  const subjects = document.querySelector('.subjects');
  const buttons = subjects.querySelectorAll('button');
  const entries = document.querySelectorAll('.collection li');
  subjects.hidden = false;

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const topic = button.dataset.subject;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const entry of entries) entry.hidden = topic !== 'all' && entry.dataset.topic !== topic;
    });
  }
})();
