// Pierwsza Partia — logika LP (projekt edukacyjny)
// Strona tylko dodaje sygnały do dataLayer. O wysłaniu danych do GA4 / Meta / Clarity
// decyduje GTM na podstawie zgód z Cookiebot. Do dataLayer NIGDY nie trafiają wartości pól.

window.dataLayer = window.dataLayer || []; // nie nadpisujemy istniejącej tablicy

function pushSignal(data) {
  window.dataLayer.push(data);
}

// ---------- Menu mobilne ----------
var menuButton = document.getElementById('menu-button');
var nav = document.getElementById('main-nav');
menuButton.addEventListener('click', function () {
  var open = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
});
nav.addEventListener('click', function (e) {
  if (e.target.tagName === 'A') nav.classList.remove('is-open');
});

// ---------- cta_click: raz na każde rzeczywiste kliknięcie ----------
document.querySelectorAll('.js-cta').forEach(function (cta) {
  cta.addEventListener('click', function () {
    pushSignal({ event: 'cta_click', cta_location: cta.dataset.ctaLocation });
  });
});

// ---------- Formularz demonstracyjny ----------
var form = document.getElementById('lead-form');
var submitButton = document.getElementById('submit-button');
var successBox = document.getElementById('form-success');
var formStarted = false;
var leadSent = false;

// form_start: pierwsza zmiana wartości dowolnego pola w tym wyświetleniu strony
form.addEventListener('input', startForm);
form.addEventListener('change', startForm);
function startForm() {
  if (formStarted) return;
  formStarted = true;
  pushSignal({ event: 'form_start', form_id: 'lead-form' });
}

function setError(field, message) {
  var input = document.getElementById(field);
  var error = document.getElementById(field + '-error');
  if (message) {
    error.textContent = message;
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
  } else {
    error.textContent = '';
    error.hidden = true;
    input.removeAttribute('aria-invalid');
  }
  return !message;
}

// WALIDACJA — tutaj sprawdzane są pola (nic nie jest wysyłane)
function validate() {
  var name = form.elements['name'].value.trim();
  var email = form.elements['email'].value.trim();
  var ok = true;
  ok = setError('name', name.length < 2 ? 'Wpisz imię (minimum 2 znaki).' : '') && ok;
  ok = setError('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Podaj poprawny adres, np. test@example.com.') && ok;
  ok = setError('age', form.elements['age'].value ? '' : 'Wybierz przedział wiekowy.') && ok;
  ok = setError('demo', form.elements['demo'].checked ? '' : 'Potwierdź demonstracyjny charakter formularza.') && ok;
  return ok;
}

form.addEventListener('submit', function (e) {
  e.preventDefault(); // brak żądania do serwera i brak danych w URL
  if (leadSent) return; // drugi sukces w tym wyświetleniu strony jest niemożliwy

  if (!validate()) {
    var firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return; // błąd = brak lead_success
  }

  // SUKCES DEMONSTRACJI — dopiero tutaj wysyłamy sygnał (bez wartości pól)
  leadSent = true;
  submitButton.disabled = true;
  successBox.hidden = false;
  pushSignal({ event: 'lead_success', form_id: 'lead-form' });
  form.reset();
});

// ---------- Zgody (Cookiebot) ----------
// Przycisk „Ustawienia prywatności” ponownie otwiera baner Cookiebot.
document.getElementById('privacy-settings').addEventListener('click', function () {
  if (window.Cookiebot && typeof window.Cookiebot.renew === 'function') {
    window.Cookiebot.renew();
  } else {
    console.warn('Cookiebot nie jest jeszcze załadowany (ładuje go GTM).');
  }
});

// Po cofnięciu wcześniej udzielonej kategorii przeładowujemy stronę,
// aby załadowane wcześniej biblioteki (GA4, Meta, Clarity) przestały działać.
var previousConsent = null;
window.addEventListener('CookiebotOnConsentReady', function () {
  var c = window.Cookiebot.consent;
  var current = { statistics: !!c.statistics, marketing: !!c.marketing };
  if (previousConsent &&
      ((previousConsent.statistics && !current.statistics) ||
       (previousConsent.marketing && !current.marketing))) {
    window.location.reload();
    return;
  }
  previousConsent = current;
});
