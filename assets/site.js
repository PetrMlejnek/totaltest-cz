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
      try {
        cache[repo] = fetch('https://api.github.com/repos/' + repo + '/releases/latest')
          .then(function (r) { return r.ok ? r.json() : null; })
          .catch(function () { return null; });
      } catch (e) {
        cache[repo] = Promise.resolve(null);
      }
    }
    return cache[repo];
  }

  Array.prototype.forEach.call(places, function (el) {
    var repo = el.getAttribute('data-release');
    var template = el.getAttribute('data-template');
    if (!repo || !template) return;
    latest(repo).then(function (rel) {
      if (!rel || typeof rel.tag_name !== 'string') return;
      var file = el.getAttribute('data-asset');
      var asset = (rel.assets || []).filter(function (a) { return a.name === file; })[0];
      var when = new Date(rel.published_at || '');
      var values = {
        version: rel.tag_name.replace(/^v/, ''),
        date: isNaN(when) ? '' : when.toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
        size: asset && asset.size
          ? (asset.size / 1048576).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '\u00a0MB'
          : ''
      };
      // The template is a list of parts separated by " · ". A part whose value is missing is left out.
      var parts = template.split(' \u00b7 ').filter(function (part) {
        var m = /\{(\w+)\}/.exec(part);
        return !m || values[m[1]];
      });
      if (!values.version) return;
      el.textContent = parts.join(' \u00b7 ').replace(/\{(\w+)\}/g, function (all, key) { return values[key] || ''; });
    }).catch(function () {});
  });
})();
