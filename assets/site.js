// Shows the number, date and size of the newest release next to each download button.
// The figures come from the public GitHub API. Without JavaScript, or when GitHub does not
// answer, the text written in the page stays as it is.
(function () {
  var places = document.querySelectorAll('[data-release]');
  if (!places.length || !window.fetch) return;
  var lang = document.documentElement.lang || 'en';
  var cache = {};

  function latest(repo) {
    if (!cache[repo]) {
      cache[repo] = fetch('https://api.github.com/repos/' + repo + '/releases/latest')
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return cache[repo];
  }

  Array.prototype.forEach.call(places, function (el) {
    latest(el.getAttribute('data-release')).then(function (rel) {
      if (!rel || !rel.tag_name) return;
      var file = el.getAttribute('data-asset');
      var asset = (rel.assets || []).filter(function (a) { return a.name === file; })[0];
      var size = asset
        ? (asset.size / 1048576).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' MB'
        : '';
      var date = new Date(rel.published_at).toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric' });
      el.textContent = el.getAttribute('data-template')
        .replace('{version}', rel.tag_name.replace(/^v/, ''))
        .replace('{date}', date)
        .replace('{size}', size);
    });
  });
})();
