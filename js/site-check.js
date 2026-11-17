/* Free Website Check page (/free-website-check/).
   1. The visitor enters a URL; /api/site-check runs a quick check plus Google
      PageSpeed Insights (mobile) and returns a small report.
   2. The report is drawn here (scores, timings, health checks, top issues).
   3. The lead form sends their name + email/WhatsApp (and the report summary)
      to /api/site-check, which saves it for Harman and emails him. */
(function () {
	'use strict';
	var $ = function (id) { return document.getElementById(id); };
	var form = $('hs-check-form');
	if (!form) return;
	var input = $('hs-check-url');
	var btn = $('hs-check-btn');
	var errorBox = $('hs-check-error');
	var progress = $('hs-check-progress');
	var steps = progress ? progress.querySelectorAll('li') : [];
	var result = $('hs-check-result');
	var lead = $('hs-check-lead');
	var leadForm = $('hs-check-lead-form');
	var lastUrl = '';
	var summary = '';
	var stepTimer = null;

	function esc(s) {
		return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function band(score) {
		if (score == null) return 'none';
		return score >= 90 ? 'good' : score >= 50 ? 'ok' : 'bad';
	}
	function showError(msg) {
		errorBox.textContent = msg;
		errorBox.hidden = !msg;
	}
	function prettyUrl(u) { return String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); }

	// ---- progress steps (the scan takes ~20-40s; steps advance on a timer) ----
	function startSteps() {
		progress.hidden = false;
		var i = 0;
		var at = [0, 2500, 9000, 22000];
		[].forEach.call(steps, function (li) { li.className = ''; });
		steps[0].className = 'is-active';
		var t0 = Date.now();
		stepTimer = setInterval(function () {
			var el = Date.now() - t0;
			while (i < steps.length - 1 && el >= at[i + 1]) {
				steps[i].className = 'is-done';
				i++;
				steps[i].className = 'is-active';
			}
		}, 300);
	}
	function stopSteps(ok) {
		clearInterval(stepTimer);
		if (ok) [].forEach.call(steps, function (li) { li.className = 'is-done'; });
		setTimeout(function () { progress.hidden = true; }, ok ? 400 : 0);
	}

	// ---- drawing the report ----
	function ring(label, score) {
		var b = band(score);
		var c = 2 * Math.PI * 40;
		var off = score == null ? c : c * (1 - score / 100);
		return '<div class="hs-check__score is-' + b + '"><div class="hs-check__ring">' +
			'<svg viewBox="0 0 92 92" aria-hidden="true"><circle class="bg" cx="46" cy="46" r="40" fill="none" stroke-width="8"/>' +
			'<circle class="fg" cx="46" cy="46" r="40" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-off="' + off.toFixed(1) + '"/></svg>' +
			'<span>' + (score == null ? '–' : score) + '</span></div><h4>' + esc(label) + '</h4></div>';
	}
	function metric(label, display, b) {
		return '<div class="hs-check__metric is-' + (b || 'none') + '"><small>' + esc(label) + '</small><b>' + esc(display || '–') + '</b></div>';
	}
	function mBand(m) { return !m || m.score == null ? 'none' : m.score >= 0.9 ? 'good' : m.score >= 0.5 ? 'ok' : 'bad'; }
	function kb(n) { return n == null ? '–' : n >= 1024 ? (n / 1024).toFixed(1) + ' MB' : n + ' KB'; }

	var lastData = null;
	var view = 'mobile';
	var ICON = {
		mobile: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2" stroke-linecap="round"/></svg>',
		desktop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 16.5v4" stroke-linecap="round"/></svg>'
	};

	function render(data) {
		lastData = data;
		view = data.psi || !data.psiDesktop ? 'mobile' : 'desktop';
		draw();
		summary = buildSummary(data);
	}

	function tab(name, label, p) {
		var sc = p ? p.scores.performance : null;
		return '<button type="button" role="tab" class="hs-check__tab' + (view === name ? ' is-active' : '') + '" data-view="' + name + '" aria-selected="' + (view === name) + '">' +
			ICON[name] + label + (sc == null ? '' : '<span class="hs-check__tab-score is-' + band(sc) + '">' + sc + '</span>') + '</button>';
	}

	function draw() {
		var data = lastData, q = data.quick;
		var p = view === 'desktop' ? data.psiDesktop : data.psi;
		var on = view === 'desktop' ? 'on computers' : 'on phones';
		var perf = p ? p.scores.performance : null;
		var verdict, vb;
		if (perf == null) { verdict = 'Quick check done'; vb = 'ok'; }
		else if (perf >= 90) { verdict = 'Fast ' + on + '. Nice work.'; vb = 'good'; }
		else if (perf >= 50) { verdict = "Okay " + on + ", but you're losing some visitors"; vb = 'ok'; }
		else { verdict = 'Slow ' + on + ". You're likely losing visitors"; vb = 'bad'; }

		var html = '<div class="hs-check__head"><div class="hs-check__site">Tested on ' + view + '<b>' + esc(prettyUrl((p && p.testedUrl) || (q && q.finalUrl) || data.url)) + '</b></div>' +
			'<span class="hs-check__verdict is-' + vb + '">' + esc(verdict) + '</span></div>';

		html += '<div class="hs-check__tabs" role="tablist" aria-label="Device">' + tab('mobile', 'Mobile', data.psi) + tab('desktop', 'Desktop', data.psiDesktop) + '</div>';

		if (p) {
			html += '<div class="hs-check__scores">' + ring('Speed (' + view + ')', p.scores.performance) + ring('SEO', p.scores.seo) +
				ring('Accessibility', p.scores.accessibility) + ring('Best practices', p.scores.bestPractices) + '</div>';
			var m = p.metrics || {};
			html += '<div class="hs-check__metrics">' +
				metric('Main content visible (LCP)', m.lcp && m.lcp.display, mBand(m.lcp)) +
				metric('First thing on screen (FCP)', m.fcp && m.fcp.display, mBand(m.fcp)) +
				metric('Page frozen while loading (TBT)', m.tbt && m.tbt.display, mBand(m.tbt)) +
				metric('Layout jumping (CLS)', m.cls && m.cls.display, mBand(m.cls)) +
				metric('Total page size', kb(p.pageWeightKb), p.pageWeightKb == null ? 'none' : p.pageWeightKb < 1600 ? 'good' : p.pageWeightKb < 4000 ? 'ok' : 'bad') +
				metric('Server response', q ? (q.responseMs / 1000).toFixed(2) + ' s' : '–', !q ? 'none' : q.responseMs < 800 ? 'good' : q.responseMs < 1800 ? 'ok' : 'bad') +
				'</div>';
		}

		var checks = '';
		if (q) {
			checks += '<li class="' + (q.https ? 'is-good' : 'is-bad') + '">' + (q.https ? 'Secure (HTTPS) connection' : 'Not using HTTPS: browsers show "Not secure"') + '</li>';
			checks += '<li class="' + (q.viewport ? 'is-good' : 'is-bad') + '">' + (q.viewport ? 'Set up for mobile screens' : 'No mobile viewport: may look tiny on phones') + '</li>';
			checks += '<li class="' + (q.title ? 'is-good' : 'is-bad') + '">' + (q.title ? 'Page title: <small>' + esc(q.title.slice(0, 70)) + '</small>' : 'No page title for Google') + '</li>';
			checks += '<li class="' + (q.description ? (q.description.length > 50 ? 'is-good' : 'is-ok') : 'is-bad') + '">' +
				(q.description ? 'Google description set' + (q.description.length > 50 ? '' : ' (but very short)') : 'No meta description: Google writes its own snippet') + '</li>';
			if (!p) checks += '<li class="' + (q.responseMs < 800 ? 'is-good' : q.responseMs < 1800 ? 'is-ok' : 'is-bad') + '">Server responded in ' + (q.responseMs / 1000).toFixed(2) + ' s</li>';
			if (q.wordpress) checks += '<li>Built with WordPress</li>';
			if (q.shopify) checks += '<li>Built with Shopify</li>';
		} else {
			checks += '<li class="is-ok">Couldn\'t open the page directly (it may block automated visits)</li>';
		}

		var issues = '';
		if (p && p.issues && p.issues.length) {
			p.issues.forEach(function (x) {
				var gain = x.savingsMs >= 100 ? ' <small>(could save ~' + (x.savingsMs >= 1000 ? (x.savingsMs / 1000).toFixed(1) + ' s' : x.savingsMs + ' ms') + ')</small>'
					: x.savingsKb > 20 ? ' <small>(~' + kb(x.savingsKb) + ' smaller)</small>' : '';
				issues += '<li class="is-ok">' + esc(x.title) + gain + '</li>';
			});
		} else if (p) {
			issues = '<li class="is-good">No big speed problems found</li>';
		}

		html += '<div class="hs-check__cols"><div class="hs-check__box"><h3>Quick health checks</h3><ul class="hs-check__list">' + checks + '</ul></div>' +
			(issues ? '<div class="hs-check__box"><h3>What\'s slowing it down (' + view + ')</h3><ul class="hs-check__list">' + issues + '</ul></div>' : '') + '</div>';

		if (!p) {
			html += '<p class="hs-check__note">' + (data.psiError === 'busy'
				? "Google's speed test is busy right now, so the " + view + " scores are missing. Try again in a minute, or ask for the free review below and I'll run the full test myself."
				: "Google's " + view + " speed test couldn't finish for this site (some sites block automated tests). Ask for the free review below and I'll check it myself.") + '</p>';
		}

		result.innerHTML = html;
		result.hidden = false;
		[].forEach.call(result.querySelectorAll('.hs-check__tab'), function (b) {
			b.addEventListener('click', function () {
				if (view === b.getAttribute('data-view')) return;
				view = b.getAttribute('data-view');
				draw();
				var t = result.querySelector('.hs-check__tab.is-active');
				if (t) t.focus();
			});
		});
		// animate the rings
		requestAnimationFrame(function () {
			requestAnimationFrame(function () {
				[].forEach.call(result.querySelectorAll('.fg'), function (c) { c.style.strokeDashoffset = c.getAttribute('data-off'); });
			});
		});
	}

	// plain-text summary that goes with the lead
	function buildSummary(data) {
		var q = data.quick, s = [];
		[['Mobile', data.psi], ['Desktop', data.psiDesktop]].forEach(function (d) {
			var p = d[1];
			if (!p) { s.push(d[0] + ': PageSpeed did not finish (' + (data.psiError || 'unknown') + ').'); return; }
			var mm = p.metrics || {};
			s.push(d[0] + ': speed ' + p.scores.performance + '/100, SEO ' + p.scores.seo + ', accessibility ' + p.scores.accessibility + ', best practices ' + p.scores.bestPractices +
				'. LCP ' + ((mm.lcp && mm.lcp.display) || '-') + ', FCP ' + ((mm.fcp && mm.fcp.display) || '-') + ', TBT ' + ((mm.tbt && mm.tbt.display) || '-') + ', CLS ' + ((mm.cls && mm.cls.display) || '-') + ', page size ' + kb(p.pageWeightKb) + '.' +
				(p.issues && p.issues.length ? ' Top issues: ' + p.issues.map(function (x) { return x.title; }).join('; ') + '.' : ''));
		});
		if (q) {
			s.push('HTTPS ' + (q.https ? 'yes' : 'NO') + ', mobile viewport ' + (q.viewport ? 'yes' : 'NO') + ', title ' + (q.title ? 'yes' : 'NO') + ', meta description ' + (q.description ? 'yes' : 'NO') +
				', server response ' + (q.responseMs / 1000).toFixed(2) + ' s' + (q.wordpress ? ', WordPress' : '') + (q.shopify ? ', Shopify' : '') + '.');
		}
		return s.join('\n');
	}

	// ---- scan ----
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var url = input.value.trim();
		if (!url) { showError('Enter your website address first.'); input.focus(); return; }
		showError('');
		result.hidden = true;
		btn.disabled = true;
		btn.setAttribute('aria-busy', 'true');
		startSteps();
		var ctrl = window.AbortController ? new AbortController() : null;
		var killer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 95000);
		fetch('/api/site-check', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ action: 'scan', url: url }),
			signal: ctrl ? ctrl.signal : undefined,
		})
			.then(function (r) { return r.json().catch(function () { return { error: 'Something went wrong. Please try again.' }; }); })
			.then(function (data) {
				clearTimeout(killer);
				stopSteps(!!(data && data.ok));
				if (!data || !data.ok) { showError((data && data.error) || 'Something went wrong. Please try again.'); return; }
				lastUrl = data.url;
				render(data);
				lead.hidden = false;
				if (typeof fitCaptcha === 'function') fitCaptcha();
				var leadUrl = $('hs-lead-url');
				if (leadUrl) leadUrl.value = data.url;
				setTimeout(function () { result.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 450);
				if (window.gtag) window.gtag('event', 'website_check', { performance: data.psi ? data.psi.scores.performance : -1, performance_desktop: data.psiDesktop ? data.psiDesktop.scores.performance : -1 });
			})
			.catch(function () {
				clearTimeout(killer);
				stopSteps(false);
				showError('The check took too long or the connection dropped. Please try again.');
			})
			.then(function () { btn.disabled = false; btn.removeAttribute('aria-busy'); });
	});

	// ---- reCAPTCHA (same site key as the contact form) ----
	// Google's script (~390 KB) loads only once the visitor starts using the form;
	// its box already has its space, so nothing moves when it appears.
	var capBox = $('hs-lead-captcha');
	var capId = null;
	var capLoading = false;
	function fitCaptcha() {
		if (!capBox) return;
		var w = capBox.parentNode.clientWidth;
		// While the form is hidden its width is 0: leave the box at full size then.
		if (!w) { capBox.style.transform = ''; capBox.parentNode.style.height = ''; return; }
		var sc = Math.min(1, w / 304);
		capBox.style.transform = sc < 1 ? 'scale(' + sc + ')' : '';
		capBox.style.transformOrigin = '0 0';
		capBox.parentNode.style.height = Math.ceil(78 * sc) + 'px';
	}
	window.hsCheckCaptchaReady = function () {
		if (!capBox || capId !== null || !window.grecaptcha) return;
		capId = window.grecaptcha.render(capBox, {
			sitekey: capBox.getAttribute('data-sitekey'),
			theme: document.body.classList.contains('light-mode') ? 'light' : 'dark',
		});
		fitCaptcha();
	};
	function loadCaptcha() {
		if (capLoading || !capBox) return;
		capLoading = true;
		var sc = document.createElement('script');
		sc.src = 'https://www.google.com/recaptcha/api.js?onload=hsCheckCaptchaReady&render=explicit';
		sc.async = true;
		sc.defer = true;
		document.body.appendChild(sc);
	}
	function captchaToken() {
		try { return capId !== null && window.grecaptcha ? window.grecaptcha.getResponse(capId) : ''; } catch (e) { return ''; }
	}
	function resetCaptcha() {
		try { if (capId !== null && window.grecaptcha) window.grecaptcha.reset(capId); } catch (e) { /* ignore */ }
	}
	if (leadForm) {
		['focusin', 'pointerenter', 'pointerdown', 'touchstart', 'input'].forEach(function (ev) {
			leadForm.addEventListener(ev, loadCaptcha, { once: true, passive: true });
		});
		fitCaptcha();
		window.addEventListener('resize', fitCaptcha);
	}

	// ---- lead ----
	if (leadForm) leadForm.addEventListener('submit', function (e) {
		e.preventDefault();
		var send = leadForm.querySelector('button[type="submit"]');
		var err = $('hs-lead-error');
		var payload = {
			action: 'lead',
			url: ($('hs-lead-url') && $('hs-lead-url').value) || lastUrl || input.value,
			name: $('hs-lead-name').value,
			contact: $('hs-lead-contact').value,
			note: $('hs-lead-note').value,
			company: $('hs-lead-company').value,
			summary: summary,
			report: lastData ? { mobile: lastData.psi, desktop: lastData.psiDesktop, quick: lastData.quick } : null,
			captcha: captchaToken(),
		};
		if (!payload.name.trim() || !payload.contact.trim()) { err.textContent = 'Please add your name and an email or WhatsApp number.'; err.hidden = false; return; }
		if (!payload.captcha) { loadCaptcha(); err.textContent = 'Please tick "I\'m not a robot" first.'; err.hidden = false; return; }
		err.hidden = true;
		send.disabled = true;
		var label = send.innerHTML;
		send.innerHTML = 'Sending…';
		fetch('/api/site-check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
			.then(function (r) { return r.json().catch(function () { return {}; }); })
			.then(function (data) {
				if (data && data.ok) {
					var first = payload.name.trim().split(/\s+/)[0];
					leadForm.parentNode.innerHTML = '<div class="hs-check__done"><svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
						'<h3>Thanks, ' + esc(first) + '! Got it.</h3><p>I\'ll look at ' + esc(prettyUrl(payload.url)) + ' myself and send you the 3 things I\'d fix first, usually within 24 hours.</p></div>';
					if (window.gtag) window.gtag('event', 'generate_lead', { method: 'website_check' });
				} else {
					resetCaptcha();
					err.textContent = (data && data.error) || 'Something went wrong. Please try the contact page instead.';
					err.hidden = false;
					send.disabled = false;
					send.innerHTML = label;
				}
			})
			.catch(function () {
				resetCaptcha();
				err.textContent = 'Connection problem. Please try again.';
				err.hidden = false;
				send.disabled = false;
				send.innerHTML = label;
			});
	});

	// ?url=example.com pre-fills the address box, e.g. from a blog post link
	var pre = new URLSearchParams(location.search).get('url');
	if (pre) { input.value = pre; }
})();
