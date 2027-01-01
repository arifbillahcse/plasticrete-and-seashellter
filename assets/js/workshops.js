/* Workshops: "Ask for a place" next to a date fills in that day in the form. */
document.querySelectorAll('[data-day]').forEach(function (a) {
  a.addEventListener('click', function () { document.getElementById('f-day').value = a.dataset.day; });
});
