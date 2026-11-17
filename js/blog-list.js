/* Blog listing (/blog/): pagination (15 posts a page) and the search / category
   filters the post sidebars link to (?q=..., ?category=..., ?page=N).
   Without JavaScript every post is simply listed. */
(function () {
  'use strict';
  var PER_PAGE = 15;
  var grid = document.querySelector('.blog-grid');
  var pager = document.getElementById('hs-blog-pager');
  var status = document.getElementById('hs-blog-status');
  if (!grid || !pager) return;

  var items = Array.prototype.slice.call(grid.children).filter(function (el) {
    return el.querySelector('.blog-card');
  });
  var posts = items.map(function (el) {
    var cat = (el.querySelector('.blog-card__category') || {}).textContent || '';
    return {
      el: el,
      cat: cat.trim(),
      catSlug: slug(cat),
      text: (el.textContent || '').toLowerCase().replace(/\s+/g, ' ')
    };
  });

  function slug(s) { return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  function readState() {
    var p = new URLSearchParams(location.search);
    var page = parseInt(p.get('page'), 10);
    return { q: (p.get('q') || '').trim(), category: slug(p.get('category') || ''), page: page > 0 ? page : 1 };
  }

  function urlFor(state, page) {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.category) p.set('category', state.category);
    if (page > 1) p.set('page', page);
    var qs = p.toString();
    return location.pathname + (qs ? '?' + qs : '') + '#blog-section';
  }

  // 1 … 4 5 [6] 7 8 … 12
  function pageList(cur, total) {
    if (total <= 7) return Array.from({ length: total }, function (_, i) { return i + 1; });
    var out = [1], from = Math.max(2, cur - 1), to = Math.min(total - 1, cur + 1);
    if (cur <= 3) { from = 2; to = 4; }
    if (cur >= total - 2) { from = total - 3; to = total - 1; }
    if (from > 2) out.push('…');
    for (var i = from; i <= to; i++) out.push(i);
    if (to < total - 1) out.push('…');
    out.push(total);
    return out;
  }

  function render(state, scroll) {
    var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    var matches = posts.filter(function (p) {
      if (state.category && p.catSlug !== state.category) return false;
      return words.every(function (w) { return p.text.indexOf(w) !== -1; });
    });
    var total = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    var page = Math.min(state.page, total);
    var start = (page - 1) * PER_PAGE;
    var shown = matches.slice(start, start + PER_PAGE);

    posts.forEach(function (p) { p.el.hidden = shown.indexOf(p) === -1; });
    shown.forEach(function (p) {
      // cards revealed after the first paint skip the scroll-in animation
      var card = p.el.querySelector('.blog-card');
      if (card && scroll) { card.style.visibility = 'visible'; card.style.animationName = 'none'; }
    });

    // filter summary
    var filtered = state.q || state.category;
    if (status) {
      if (filtered) {
        var label = [];
        if (state.category) {
          var c = posts.filter(function (p) { return p.catSlug === state.category; })[0];
          label.push('in <strong>' + esc(c ? c.cat : state.category) + '</strong>');
        }
        if (state.q) label.unshift('for <strong>&ldquo;' + esc(state.q) + '&rdquo;</strong>');
        status.innerHTML =
          '<span class="hs-blog-status__text">' + matches.length + (matches.length === 1 ? ' article ' : ' articles ') + label.join(' ') + '</span>' +
          '<a class="hs-blog-status__clear" href="' + location.pathname + '#blog-section" data-page="clear">Clear filter <i class="fa-light fa-times" aria-hidden="true"></i></a>';
        status.hidden = false;
      } else {
        status.hidden = true;
        status.innerHTML = '';
      }
    }

    // category chips
    Array.prototype.forEach.call(document.querySelectorAll('[data-cat]'), function (a) {
      var on = a.getAttribute('data-cat') === state.category;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });

    // empty state
    var empty = document.getElementById('hs-blog-empty');
    if (empty) empty.hidden = matches.length > 0;

    // pager
    if (!matches.length) { pager.hidden = true; pager.innerHTML = ''; }
    else {
      var html = '<p class="hs-blog-pager__info">Showing <strong>' + (start + 1) + '&ndash;' + (start + shown.length) +
        '</strong> of <strong>' + matches.length + '</strong> ' + (matches.length === 1 ? 'article' : 'articles') + '</p>';
      html += '<div class="hs-blog-pager__nav">';
      html += page > 1
        ? '<a class="hs-blog-pager__btn is-prev" href="' + urlFor(state, page - 1) + '" data-page="' + (page - 1) + '" rel="prev"><i class="fa-light fa-arrow-left" aria-hidden="true"></i><span>Prev</span></a>'
        : '<span class="hs-blog-pager__btn is-prev" aria-disabled="true"><i class="fa-light fa-arrow-left" aria-hidden="true"></i><span>Prev</span></span>';
      html += '<ol class="hs-blog-pager__pages">';
      pageList(page, total).forEach(function (n) {
        if (n === '…') html += '<li><span class="hs-blog-pager__gap" aria-hidden="true">&hellip;</span></li>';
        else if (n === page) html += '<li><span class="hs-blog-pager__num is-active" aria-current="page"><span class="sr-only">Page </span>' + n + '</span></li>';
        else html += '<li><a class="hs-blog-pager__num" href="' + urlFor(state, n) + '" data-page="' + n + '"><span class="sr-only">Page </span>' + n + '</a></li>';
      });
      html += '</ol>';
      html += page < total
        ? '<a class="hs-blog-pager__btn is-next" href="' + urlFor(state, page + 1) + '" data-page="' + (page + 1) + '" rel="next"><span>Next</span><i class="fa-light fa-arrow-right" aria-hidden="true"></i></a>'
        : '<span class="hs-blog-pager__btn is-next" aria-disabled="true"><span>Next</span><i class="fa-light fa-arrow-right" aria-hidden="true"></i></span>';
      html += '</div>';
      pager.innerHTML = html;
      pager.hidden = false;
    }

    if (scroll) {
      var top = document.getElementById('blog-section').getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-page]');
    if (!a || !a.href || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    render(readState(), true);
  });
  window.addEventListener('popstate', function () { render(readState(), true); });

  var input = document.getElementById('hs-blog-q');
  var initial = readState();
  render(initial, false);
  if (input) {
    input.value = initial.q;
    var timer;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var st = readState();
        st.q = input.value.trim();
        st.page = 1;
        history.replaceState(null, '', urlFor(st, 1));
        render(st, false);
      }, 180);
    });
    input.form.addEventListener('submit', function (e) { e.preventDefault(); input.blur(); });
  }
  window.addEventListener('popstate', function () { if (input) input.value = readState().q; });
})();
