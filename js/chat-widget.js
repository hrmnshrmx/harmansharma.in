/* Harman's Assistant: the chat window.
 * Loaded only when the chat button (includes/footer.html) is first used.
 * Talks to /api/chat (functions/api/chat.js), which streams the reply.
 *
 * Safety: replies are shown with a tiny Markdown renderer that escapes ALL HTML
 * first and only allows bold/italic/lists/links (http(s) or same-site), so no
 * reply can inject HTML or scripts into the page.
 */
(function () {
	'use strict';
	if (window.hsChat) return;

	var STORE = 'hs-chat';
	var MAX_CHARS = 1000;
	var AVATAR = '/images/chat-avatar.webp?v=a551debc';
	var NAME = "Harman's Assistant";
	var GREETING = "Hello! I am Harman Sharma's personal assistant. How can I help you today?";
	var WELCOME_SEEN = 'hs-chat-welcome-seen';
	var WELCOME_PREVIEW = 'Hi, How can I help you?';
	// Suggested questions (short, complete questions). Three random ones are shown
	// each time a new chat starts; short ones share a line.
	var SUGGESTIONS = [
		'What services does he offer?',
		'How much does a website cost?',
		'Can I see his projects?',
		'How can I hire Harman?',
		'Does he build Shopify stores?',
		'How experienced is Harman?',
		'How long does a website take?',
		'Does he offer support after launch?'
	];
	// Questions that fit the page the visitor is on (two of these + one general).
	var PAGE_SUGGESTIONS = [
		[/^\/services/, ['How much does a website cost?', 'What are the prices in USD?', 'What is in the Business website package?', 'Does he offer maintenance plans?', 'How do payments work?']],
		[/^\/(creations|lab)/, ['Can I see his projects?', 'Has he built online stores?', 'Which technologies does he use?', 'Can he build something similar for me?']],
		[/^\/apps/, ['Does he build Android apps?', 'Can he build an app for my business?', 'Which apps has he made?']],
		[/^\/contact/, ['How can I hire Harman?', 'How quickly does he reply?', 'Can I get a free quote?', 'Does he work with clients abroad?']],
		[/^\/about/, ['How experienced is Harman?', 'Where has he worked?', 'What are his main skills?']]
	];
	function shuffled(list) {
		var pool = list.slice();
		for (var i = pool.length - 1; i > 0; i--) {
			var j = Math.floor(Math.random() * (i + 1));
			var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
		}
		return pool;
	}
	function pickSuggestions(n) {
		var page = [];
		PAGE_SUGGESTIONS.forEach(function (p) { if (p[0].test(location.pathname)) page = p[1]; });
		var picked = shuffled(page).slice(0, page.length ? n - 1 : 0);
		shuffled(SUGGESTIONS).forEach(function (q) {
			if (picked.length < n && picked.indexOf(q) === -1) picked.push(q);
		});
		return picked;
	}
	var ICON = {
		restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
		close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
		send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
		stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>'
	};

	// ---------------------------------------------------------------- state
	var state = load();
	function load() {
		try {
			var s = JSON.parse(localStorage.getItem(STORE) || 'null');
			if (s && Array.isArray(s.messages)) return s;
		} catch (e) { /* private mode etc. */ }
		return fresh(false);
	}
	function fresh(isOpen) {
		// unread: replies that arrived while the window was closed (badge count)
		// preview: the latest of them, shown as a small card next to the button
		// active: last time something happened in this chat (how long to keep checking)
		return { id: null, messages: [], open: isOpen, mode: 'ai', lastHumanId: 0, unread: 0, preview: null, active: 0 };
	}
	function save() {
		try {
			var welcomePreview = state.preview && state.preview.welcome ? state.preview : null;
			if (welcomePreview) state.preview = null;
			state.messages = state.messages.slice(-40);
			localStorage.setItem(STORE, JSON.stringify(state));
			if (welcomePreview) state.preview = welcomePreview;
		} catch (e) { /* ignore */ }
	}
	function touch() { state.active = Date.now(); }

	// ---------------------------------------------------------------- safe Markdown
	function esc(s) {
		return String(s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function isInternal(url) {
		return url.charAt(0) === '/' || /^https?:\/\/(www\.)?harmansharma\.in(\/|$)/i.test(url) || url.indexOf(location.origin + '/') === 0;
	}
	function link(url, text) {
		var internal = isInternal(url.replace(/&amp;/g, '&'));
		// Links to this site become relative ("/contact/"), so they also stay on
		// preview/test addresses of the site.
		var href = internal ? (url.replace(/^https?:\/\/(www\.)?harmansharma\.in/i, '').replace(location.origin, '') || '/') : url;
		// Links to the contact page land straight on the enquiry form (on phones the
		// form sits below the phone/email/address boxes, out of sight).
		if (internal && /^\/contact\/?(\?[^#]*)?$/.test(href)) href += '#enquiry-form';
		return '<a href="' + href + '"' + (internal ? ' data-internal' : ' target="_blank" rel="noopener noreferrer nofollow"') + '>' + text + '</a>';
	}
	function inline(s) { // s is already HTML-escaped
		var links = [];
		var keep = function (html) { links.push(html); return '\u0000' + (links.length - 1) + '\u0000'; };
		s = s.replace(/\[([^\]\n]{1,200})\]\(((?:https?:\/\/|\/)[^\s)]*)\)/g, function (m, t, u) { return keep(link(u, t)); });
		s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]*[^\s<).,;:!?'"])/g, function (m, p, u) { return p + keep(link(u, u)); });
		s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
			.replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g, '$1<em>$2</em>')
			.replace(/`([^`\n]+)`/g, '<code>$1</code>');
		return s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return links[+i]; });
	}
	function markdown(src) {
		var lines = esc(String(src).replace(/\u0000/g, '')).replace(/\r/g, '').split('\n');
		var html = '', para = [], list = null;
		function endPara() { if (para.length) { html += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } }
		function endList() { if (list) { html += '</' + list + '>'; list = null; } }
		lines.forEach(function (raw) {
			var line = raw.replace(/^\s*#{1,6}\s+/, '').replace(/\s+$/, '');
			var ul = /^\s*[-*•]\s+(.*)$/.exec(line), ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
			if (ul || ol) {
				endPara();
				var type = ul ? 'ul' : 'ol';
				if (list !== type) { endList(); html += '<' + type + '>'; list = type; }
				html += '<li>' + inline((ul || ol)[1]) + '</li>';
			} else if (!line.trim()) {
				endPara(); endList();
			} else {
				endList(); para.push(line);
			}
		});
		endPara(); endList();
		return html || '<p></p>';
	}

	// ---------------------------------------------------------------- DOM
	var fab = document.getElementById('hs-chat-fab');
	var root, body, form, input, sendBtn, count, statusEl, controller = null, busy = false, lastFocus = null;
	var pollTimer = null, previewEl = null, previewTimer = null, baseTitle = document.title, audio = null;

	function el(tag, cls, html) {
		var n = document.createElement(tag);
		if (cls) n.className = cls;
		if (html != null) n.innerHTML = html;
		return n;
	}

	function build() {
		root = el('div', 'hs-chat');
		root.id = 'hs-chat';
		root.hidden = true;
		root.setAttribute('role', 'dialog');
		root.setAttribute('aria-label', NAME);
		root.setAttribute('data-lenis-prevent', ''); // let the chat scroll on its own (desktop smooth scrolling)
		root.innerHTML =
			'<div class="hs-chat__head">' +
				'<img class="hs-chat__avatar" src="' + AVATAR + '" alt="" width="40" height="40">' +
				'<div class="hs-chat__who"><p class="hs-chat__name">' + esc(NAME) + '</p>' +
				'<div class="hs-chat__status"><span class="hs-chat__dot" aria-hidden="true"></span>Online · Replies in seconds</div></div>' +
				'<button type="button" class="hs-chat__icon-btn" data-act="restart" aria-label="Start a new chat" title="New chat">' + ICON.restart + '</button>' +
				'<button type="button" class="hs-chat__icon-btn" data-act="close" aria-label="Close chat" title="Close">' + ICON.close + '</button>' +
			'</div>' +
			'<div class="hs-chat__body" role="log" aria-live="polite" aria-relevant="additions" tabindex="-1"></div>' +
			'<form class="hs-chat__form" novalidate>' +
				'<textarea class="hs-chat__input" rows="1" maxlength="' + MAX_CHARS + '" placeholder="Ask about Harman\'s work…" aria-label="Your message" enterkeyhint="send"></textarea>' +
				'<span class="hs-chat__count" hidden></span>' +
				'<button type="submit" class="hs-chat__send" aria-label="Send message" disabled>' + ICON.send + '</button>' +
			'</form>' +
			'<div class="hs-chat__note">Chats are saved to help improve answers · <a href="/privacy-policy/#chat-assistant">Privacy</a></div>';
		document.body.appendChild(root);

		body = root.querySelector('.hs-chat__body');
		form = root.querySelector('.hs-chat__form');
		input = root.querySelector('.hs-chat__input');
		sendBtn = root.querySelector('.hs-chat__send');
		count = root.querySelector('.hs-chat__count');
		statusEl = root.querySelector('.hs-chat__status');
		setStatus();

		root.querySelector('[data-act="close"]').addEventListener('click', function () { if (window.hsHaptic) window.hsHaptic(); close(); });
		root.querySelector('[data-act="restart"]').addEventListener('click', restart);
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			if (busy) return stop();
			send(input.value);
		});
		input.addEventListener('input', onInput);
		input.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
				e.preventDefault();
				if (!busy) send(input.value);
			}
		});
		root.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') { e.stopPropagation(); close(); }
		});
		body.addEventListener('click', function (e) {
			var a = e.target.closest('a[data-internal]');
			// A link to another page of the site: on computers the chat stays open on the
			// next page (it sits beside the page). On phones the chat covers the whole
			// screen, so close it and let the visitor see the page they asked for (e.g. the
			// contact form). The conversation is kept; the chat button reopens it.
			if (a) { state.open = !window.matchMedia('(max-width: 575px)').matches; save(); }
			var chip = e.target.closest('.hs-chat__chip');
			if (chip && !busy) send(chip.textContent);
		});
		render();
	}

	function onInput() {
		input.style.height = 'auto';
		input.style.height = Math.min(input.scrollHeight, 120) + 'px';
		var n = input.value.length;
		count.hidden = n < MAX_CHARS - 150;
		count.textContent = n + '/' + MAX_CHARS;
		count.classList.toggle('is-over', n >= MAX_CHARS);
		if (!busy) sendBtn.disabled = !input.value.trim();
	}

	function scrollDown(force) {
		var near = body.scrollHeight - body.scrollTop - body.clientHeight < 120;
		if (force || near) body.scrollTop = body.scrollHeight;
	}

	// Header status: Harman personally replying, or the assistant.
	function setStatus() {
		if (!statusEl) return;
		statusEl.innerHTML = '<span class="hs-chat__dot" aria-hidden="true"></span>' +
			(state.mode === 'human' ? 'Harman is here · replying personally' : 'Online · Replies in seconds');
	}

	// A message Harman wrote himself from the admin dashboard.
	function harmanRow(text) {
		var b = row('assistant', '<span class="hs-chat__from">Harman</span>' + markdown(text));
		b.parentNode.classList.add('hs-chat__row--harman');
		return b;
	}

	function row(role, html, extraClass) {
		var r = el('div', 'hs-chat__row hs-chat__row--' + (role === 'user' ? 'user' : 'bot'));
		if (role !== 'user') r.appendChild(el('img', 'hs-chat__row-avatar')).setAttribute('src', AVATAR);
		if (role !== 'user') r.firstChild.setAttribute('alt', '');
		var b = el('div', 'hs-chat__bubble' + (extraClass ? ' ' + extraClass : ''), html);
		r.appendChild(b);
		body.appendChild(r);
		return b;
	}

	function render() {
		body.innerHTML = '';
		var intro = el('div', 'hs-chat__intro',
			'<img src="' + AVATAR + '" alt="" width="72" height="72"><h2>' + esc(NAME) + '</h2><p>Ask me anything about Harman, his work and services.</p>');
		body.appendChild(intro);
		row('assistant', markdown(GREETING));
		state.messages.forEach(function (m) {
			if (m.role === 'user') row('user', esc(m.content));
			else if (m.error) errorRow(m.content, false);
			else if (m.from === 'harman') harmanRow(m.content);
			else row('assistant', markdown(m.content));
		});
		if (!state.messages.length) {
			var chips = el('div', 'hs-chat__chips');
			pickSuggestions(3).forEach(function (q) {
				var c = el('button', 'hs-chat__chip');
				c.type = 'button';
				c.textContent = q;
				chips.appendChild(c);
			});
			body.appendChild(chips);
		}
		scrollDown(true);
	}

	function errorRow(text, canRetry) {
		var b = row('assistant', markdown(text), 'hs-chat__bubble--error');
		if (canRetry) {
			var btn = el('button', 'hs-chat__retry', ICON.restart.replace('aria-hidden="true"', 'aria-hidden="true" width="14" height="14"') + 'Try again');
			btn.type = 'button';
			btn.addEventListener('click', function () {
				var lastUser = null;
				for (var i = state.messages.length - 1; i >= 0; i--) if (state.messages[i].role === 'user') { lastUser = state.messages[i]; break; }
				if (!lastUser || busy) return;
				// drop the failed attempt (the visitor message and the error) and resend it
				state.messages = state.messages.slice(0, state.messages.lastIndexOf(lastUser));
				save();
				render();
				send(lastUser.content);
			});
			b.appendChild(btn);
		}
		return b;
	}

	function setBusy(on) {
		busy = on;
		sendBtn.innerHTML = on ? ICON.stop : ICON.send;
		sendBtn.setAttribute('aria-label', on ? 'Stop the reply' : 'Send message');
		sendBtn.disabled = on ? false : !input.value.trim();
	}

	// ---------------------------------------------------------------- talking to /api/chat
	function send(text) {
		text = String(text || '').trim().slice(0, MAX_CHARS);
		if (!text || busy) return;
		var chips = body.querySelector('.hs-chat__chips');
		if (chips) chips.remove();
		input.value = '';
		onInput();
		var history = state.messages.filter(function (m) { return !m.error; }).slice(-12)
			.map(function (m) { return { role: m.role, content: m.content }; });
		state.messages.push({ role: 'user', content: text });
		touch();
		save();
		row('user', esc(text));
		var bubble = row('assistant', '<span class="hs-chat__typing" aria-label="Typing"><i></i><i></i><i></i></span>');
		scrollDown(true);
		setBusy(true);

		controller = new AbortController();
		var answer = '', frame = 0, gotFirst = false, ended = false;
		// Stop any pending redraw, then show the final reply (without the typing cursor).
		var end = function (text, error) {
			ended = true;
			if (frame) cancelAnimationFrame(frame);
			frame = 0;
			finish(bubble, text, error);
		};
		var timer = setTimeout(function () { if (!gotFirst && controller) controller.abort('timeout'); }, 30000);
		var paint = function () {
			frame = 0;
			if (ended) return; // the reply already finished: don't bring the typing cursor back
			bubble.innerHTML = markdown(answer);
			bubble.classList.add('is-streaming');
			scrollDown(false);
		};

		// If every AI model is briefly busy, wait a moment and ask once more before
		// showing the "busy" message (free per-minute limits usually clear quickly).
		var run = function (retried) {
		return fetch('/api/chat', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ message: text, conversationId: state.id || undefined, page: location.pathname, history: history }),
			signal: controller.signal
		}).then(function (res) {
			var type = res.headers.get('content-type') || '';
			if (!res.ok || type.indexOf('text/event-stream') === -1) {
				return res.json().catch(function () { return {}; }).then(function (data) {
					if (data && data.conversationId) state.id = data.conversationId;
					var e = new Error(data && data.error ? data.error : 'Something went wrong. Please try again.');
					e.code = data && data.code;
					throw e;
				});
			}
			var reader = res.body.getReader();
			var decoder = new TextDecoder();
			var buffer = '';
			function pump() {
				return reader.read().then(function (chunk) {
					if (chunk.done) return;
					buffer += decoder.decode(chunk.value, { stream: true });
					var events = buffer.split('\n\n');
					buffer = events.pop();
					events.forEach(function (ev) {
						if (ev.indexOf('data: ') !== 0) return;
						var d;
						try { d = JSON.parse(ev.slice(6)); } catch (e) { return; }
						if (d.type === 'start' && d.conversationId) { state.id = d.conversationId; save(); }
						else if (d.type === 'human') { state.mode = 'human'; save(); setStatus(); }
						else if (d.type === 'text') {
							gotFirst = true;
							answer += d.text;
							if (!frame) frame = requestAnimationFrame(paint);
						} else if (d.type === 'error') throw new Error(d.message || 'The reply was cut off. Please try again.');
					});
					return pump();
				});
			}
			return pump();
		}).then(function () {
			end(answer, null);
		}).catch(function (err) {
			if (!retried && err && err.code === 'busy' && controller && !controller.signal.aborted) {
				return new Promise(function (resolve) { setTimeout(resolve, 4000); }).then(function () {
					if (controller && !controller.signal.aborted) return run(true);
					end(answer, 'Stopped.');
				});
			}
			var stopped = controller && controller.signal.aborted && controller.signal.reason !== 'timeout';
			if (stopped && answer) return end(answer + ' …', null);
			var msg = stopped ? 'Stopped.'
				: (controller && controller.signal.reason === 'timeout') ? 'This is taking too long. Please try again.'
				: (err && err.message && !/fetch|network|load failed/i.test(err.message)) ? err.message
				: "Couldn't connect. Please check your internet connection and try again.";
			end(answer, msg);
		});
		};
		run(false).then(function () {
			clearTimeout(timer);
		});
	}

	function finish(bubble, answer, error) {
		if (answer && answer.trim()) {
			// Keep the same bubble (no re-animation/flicker), just show the final text.
			state.messages.push({ role: 'assistant', content: answer.trim() });
			bubble.innerHTML = markdown(answer.trim());
			bubble.classList.remove('is-streaming');
			touch();
			if (root.hidden) notify(answer.trim(), NAME); // closed while the reply was being written (beeps too)
			else alertNew();
		} else if (bubble.parentNode) {
			bubble.parentNode.remove(); // typing dots only: replace with the error below
		}
		if (error) {
			state.messages.push({ role: 'assistant', content: error, error: true });
			errorRow(error, true);
		}
		save();
		controller = null;
		setBusy(false);
		schedulePoll(true);
		scrollDown(true);
		if (!root.hidden && window.matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
	}

	function stop() {
		if (controller) controller.abort('stop');
	}

	// ---------------------------------------------------------------- open / close
	function open() {
		if (!root) build();
		if (!root.hidden) return;
		lastFocus = document.activeElement;
		root.hidden = false;
		root.classList.remove('is-closing');
		document.documentElement.classList.add('hs-chat-open');
		if (fab) { fab.setAttribute('aria-expanded', 'true'); fab.classList.add('is-open'); }
		state.open = true;
		markRead();
		save();
		scrollDown(true);
		schedulePoll(true);
		// don't pop the keyboard up on phones; do focus on desktop
		if (window.matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
		else body.focus({ preventScroll: true });
	}

	function close() {
		if (!root || root.hidden) return;
		state.open = false;
		save();
		document.documentElement.classList.remove('hs-chat-open');
		if (fab) { fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('is-open'); }
		var done = function () { root.hidden = true; root.classList.remove('is-closing'); schedulePoll(); };
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) done();
		else { root.classList.add('is-closing'); setTimeout(done, 160); }
		(lastFocus && lastFocus.focus ? lastFocus : fab || document.body).focus({ preventScroll: true });
	}

	function restart() {
		stop();
		state = fresh(true);
		save();
		markRead();
		setStatus();
		render();
		input.value = '';
		onInput();
		if (window.matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
	}

	// ---------------------------------------------------------------- new-message alerts
	// A reply that arrives while the window is closed: count badge on the round
	// button, a preview card next to it (click to open), a soft chime, and
	// "(1) New message" in the tab title while the visitor is on another tab.
	// Unread state is saved, so it follows the visitor to the next page.
	function shortText(t) {
		t = String(t).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim();
		return t.length > 110 ? t.slice(0, 107).replace(/\s+\S*$/, '') + '…' : t;
	}
	function notify(text, from) {
		state.unread = (state.unread || 0) + 1;
		state.preview = { from: from, text: shortText(text) };
		save();
		showUnread(true);
		alertNew();
	}
	// Every new message: a short beep plus a little buzz on phones.
	function alertNew() {
		chime();
		buzz();
	}
	// Android: a double vibration. iPhone has no vibration for web pages, so it
	// falls back to the site's own tap (hsHaptic), which works where Safari allows.
	function buzz() {
		try {
			if (!window.matchMedia('(pointer: coarse)').matches) return;
			if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
			else if (window.hsHaptic) window.hsHaptic();
		} catch (e) { /* no haptics: fine */ }
	}
	function welcomeSeen() {
		try { return localStorage.getItem(WELCOME_SEEN) === '1'; } catch (e) { return false; }
	}
	function markWelcomeSeen() {
		try { localStorage.setItem(WELCOME_SEEN, '1'); } catch (e) { /* ignore */ }
	}
	function markRead() {
		state.unread = 0;
		state.preview = null;
		markWelcomeSeen();
		showUnread(false);
	}
	function showUnread(isNew) {
		var n = state.unread || 0;
		if (fab) {
			fab.classList.toggle('has-unread', n > 0);
			if (n > 0) fab.setAttribute('data-count', n > 9 ? '9+' : String(n));
			else fab.removeAttribute('data-count');
			fab.setAttribute('aria-label', n > 0
				? "Chat with Harman's Assistant: " + n + ' new message' + (n > 1 ? 's' : '')
				: "Chat with Harman's Assistant");
			if (isNew && n > 0) { fab.classList.remove('is-bump'); void fab.offsetWidth; fab.classList.add('is-bump'); }
		}
		setTitle();
		var welcome = !n && state.preview && state.preview.welcome;
		if ((n > 0 || welcome) && state.preview && (!root || root.hidden)) showPreview(isNew);
		else hidePreview();
	}
	function setTitle() {
		var n = state.unread || 0;
		var t = n > 0 && document.visibilityState === 'hidden' ? '(' + n + ') New message · ' + baseTitle : baseTitle;
		if (document.title !== t) document.title = t;
	}
	function showPreview(isNew) {
		if (!previewEl) {
			previewEl = el('div', 'hs-chat-preview');
			previewEl.setAttribute('role', 'status');
			previewEl.innerHTML =
				'<button type="button" class="hs-chat-preview__open">' +
					'<img src="' + AVATAR + '" alt="" width="32" height="32">' +
					'<span class="hs-chat-preview__text"><b></b><span></span></span>' +
				'</button>' +
				'<button type="button" class="hs-chat-preview__x" aria-label="Dismiss">' + ICON.close + '</button>';
			previewEl.querySelector('.hs-chat-preview__open').addEventListener('click', function () { if (window.hsHaptic) window.hsHaptic(); open(); });
			previewEl.querySelector('.hs-chat-preview__x').addEventListener('click', function () {
				if (state.preview && state.preview.welcome) markWelcomeSeen();
				state.preview = null; // the count on the button stays until the chat is opened
				save();
				hidePreview();
			});
			document.body.appendChild(previewEl);
		}
		previewEl.querySelector('b').textContent = state.preview.from;
		previewEl.querySelector('.hs-chat-preview__text > span').textContent = state.preview.text;
		previewEl.hidden = false;
		if (isNew) { previewEl.classList.remove('is-in'); void previewEl.offsetWidth; }
		previewEl.classList.add('is-in');
		if (state.preview.welcome) markWelcomeSeen();
		// Tuck the card away after a while; the count on the button stays.
		clearTimeout(previewTimer);
		previewTimer = setTimeout(hidePreview, 15000);
	}
	function hidePreview() {
		clearTimeout(previewTimer);
		if (previewEl) { previewEl.hidden = true; previewEl.classList.remove('is-in'); }
		if (state.preview && state.preview.welcome) state.preview = null;
	}
	// Modern notification sound: a soft two-note "ding" (bell-like tone with a
	// quick pop at the start and a smooth fade), made with Web Audio, no file.
	// Browsers only allow sound after the visitor has tapped/clicked the page, so
	// the sound is unlocked on their first tap; before that it stays silent.
	function audioCtx() {
		var Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return null;
		audio = audio || new Ctx();
		if (audio.state === 'suspended') audio.resume();
		return audio;
	}
	['pointerdown', 'keydown', 'touchend'].forEach(function (e) {
		document.addEventListener(e, function unlock() {
			try { if (audioCtx() && audio.state === 'running') document.removeEventListener(e, unlock, true); } catch (x) {}
		}, true);
	});
	function chime() {
		try {
			var ctx = audioCtx();
			if (!ctx || ctx.state !== 'running') return;
			var t = ctx.currentTime + 0.01;
			var out = ctx.createGain();
			out.gain.value = 0.22;
			var lp = ctx.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 5000;
			out.connect(lp); lp.connect(ctx.destination);
			// [start, pitch]: a rising fifth, like a phone's message tone
			[[0, 987.77], [0.12, 1479.98]].forEach(function (n) {
				var at = t + n[0];
				// bell: fundamental + soft overtones that fade faster
				[[1, 1, 0.9], [2, 0.25, 0.35], [3, 0.08, 0.2]].forEach(function (h) {
					var o = ctx.createOscillator(), g = ctx.createGain();
					o.type = 'sine';
					o.frequency.setValueAtTime(n[1] * h[0] * 1.03, at); // tiny pitch drop = "pop"
					o.frequency.exponentialRampToValueAtTime(n[1] * h[0], at + 0.03);
					g.gain.setValueAtTime(0.0001, at);
					g.gain.exponentialRampToValueAtTime(h[1], at + 0.006);
					g.gain.exponentialRampToValueAtTime(0.0001, at + h[2]);
					o.connect(g); g.connect(out);
					o.start(at); o.stop(at + h[2] + 0.05);
				});
			});
		} catch (e) { /* no sound: fine */ }
	}

	// ---------------------------------------------------------------- Harman's replies
	// Harman can take a chat over from the admin at any time, also after the
	// visitor closed the window, so replies are checked for:
	//   window open:   every 5s (every 30s after 15 quiet minutes)
	//   window closed: every 15s while he is replying personally, and every 20s for
	//                  an hour after the last message otherwise
	//   tab hidden:    every 60s in those same cases (so the tab title can show it)
	var KEEP_CHECKING = 60 * 60000;
	function schedulePoll(soon) {
		clearTimeout(pollTimer);
		if (!state.id) return;
		var isOpen = root && !root.hidden;
		var quiet = Date.now() - (state.active || 0);
		var delay = isOpen ? (quiet < 15 * 60000 ? 5000 : 30000)
			: state.mode === 'human' ? 15000
			: quiet < KEEP_CHECKING ? 20000 : 0;
		if (!delay) return;
		if (document.visibilityState === 'hidden') delay = Math.max(delay, 60000);
		pollTimer = setTimeout(poll, soon ? 800 : delay);
	}
	function poll() {
		if (!busy) sync();
		if (!state.id) return;
		var id = state.id;
		fetch('/api/chat-updates?id=' + encodeURIComponent(id) + '&after=' + (state.lastHumanId || 0), { cache: 'no-store' })
			.then(function (r) { return r.ok ? r.json() : null; })
			.then(function (d) {
				if (!d) return;
				if (!busy) sync(); // another tab may have picked these up meanwhile
				if (id !== state.id) return;
				if (d.mode && d.mode !== state.mode) { state.mode = d.mode; setStatus(); }
				var isOpen = root && !root.hidden;
				(d.messages || []).forEach(function (m) {
					if (!(m.id > (state.lastHumanId || 0))) return;
					state.lastHumanId = m.id;
					touch();
					state.messages.push({ role: 'assistant', content: m.content, from: 'harman' });
					if (root) {
						var chips = body.querySelector('.hs-chat__chips');
						if (chips) chips.remove();
						harmanRow(m.content);
						scrollDown(false);
					}
					if (!isOpen) notify(m.content, 'Harman');
					else alertNew();
				});
				save();
			})
			.catch(function () { /* offline: try again later */ })
			.then(function () { schedulePoll(); });
	}
	document.addEventListener('visibilitychange', function () {
		setTitle();
		schedulePoll(document.visibilityState === 'visible');
	});

	// ---------------------------------------------------------------- several tabs
	// Every tab of the site shares one saved chat. Pick up what another tab saved
	// (new messages, read state) instead of overwriting it with an older copy.
	function sync() {
		var s;
		try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return false; }
		if (!s || !Array.isArray(s.messages)) return false;
		var changed = s.id !== state.id || s.messages.length !== state.messages.length ||
			(s.lastHumanId || 0) !== (state.lastHumanId || 0) ||
			JSON.stringify(s.messages.slice(-1)) !== JSON.stringify(state.messages.slice(-1));
		var isOpen = root && !root.hidden;
		var was = state;
		state = s;
		state.open = root ? isOpen : was.open; // each tab keeps its own window open or closed
		if (isOpen && state.unread) { state.unread = 0; state.preview = null; save(); } // read here: clear it everywhere
		if (changed && root && !busy) render();
		setStatus();
		showUnread(false);
		return changed;
	}
	window.addEventListener('storage', function (e) {
		if (e.key !== STORE || busy) return; // mid-reply: this tab saves its own copy when done
		if (sync()) schedulePoll();
	});

	function maybeShowWelcome() {
		if (welcomeSeen() || state.unread) return;
		if (root && !root.hidden) return;
		state.preview = { from: 'Harman’s Assistant', text: WELCOME_PREVIEW, welcome: true };
		showPreview(true);
	}

	window.hsChat = {
		open: open,
		close: close,
		toggle: function () { (root && !root.hidden) ? close() : open(); },
		init: function (opts) {
			if (opts && opts.open) { open(); return; }
			showUnread(false);
			schedulePoll(true);
			setTimeout(maybeShowWelcome, 800);
		}
	};
})();
