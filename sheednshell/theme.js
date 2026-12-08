/* Runs before first paint so "lights off" readers never see a white flash. */
(function () {
  try {
    if (localStorage.getItem('sns:theme') === 'night') document.documentElement.dataset.theme = 'night';
  } catch (e) { /* storage unavailable */ }
})();
