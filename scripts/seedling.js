// "Follow a request" on seedling.html. The page already shows the successful path; this replays other outcomes.
(() => {
	const trace = document.querySelector('.trace');
	if (!trace) return;

	const rows = [...trace.querySelectorAll('[data-step]')];
	const tx = trace.querySelector('.trace__tx');
	const txLabel = trace.querySelector('.trace__tx-label');
	const status = trace.querySelector('.trace__status');
	const why = trace.querySelector('.trace__why');
	const buttons = [...trace.querySelectorAll('[data-request]')];
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
	const firstInTransaction = rows.findIndex((row) => tx.contains(row));

	// stop: index of the step that refuses the request (-1 for none). last: where a replay ends.
	const requests = {
		ok: { stop: -1, status: '201 Created', why: status.dataset.okWhy },
		stranger: { stop: 2, status: '404 TENANT_NOT_FOUND', why: 'The tenant ID in the URL only selects. With no membership row, the answer is the same as for a tenant that does not exist.' },
		operator: { stop: 3, status: '403 PERMISSION_REQUIRED', why: 'Operators move stock. Only admins may overwrite a count.' },
		oversell: { stop: 6, status: '409 INSUFFICIENT_STOCK', why: 'Checked under the row lock, so nothing can change between the check and the write. Everything rolls back, the key included, so the request can be retried.' },
		replay: { stop: -1, last: firstInTransaction, status: '201 Created (replayed)', why: 'A finished request already holds this key, so its stored response is returned. Stock does not move a second time.' },
		forged: { stop: 0, status: '403 ORIGIN_DENIED', why: 'A browser can send the cookie along, but not a trusted Origin.' },
	};

	let timers = [];
	const play = (request) => {
		timers.forEach(clearTimeout);
		timers = [];
		rows.forEach((row) => row.classList.remove('is-on', 'is-stop', 'is-skipped'));
		tx.classList.remove('is-rolled-back');
		txLabel.textContent = 'One transaction';
		status.textContent = 'Running…';
		why.textContent = '';

		const last = request.last ?? (request.stop >= 0 ? request.stop : rows.length - 1);
		const at = (step, run) => (calm.matches ? run() : timers.push(setTimeout(run, step * 260)));
		for (let i = 0; i <= last; i += 1) at(i, () => rows[i].classList.add(i === request.stop ? 'is-stop' : 'is-on'));
		at(last + 1, () => {
			rows.slice(last + 1).forEach((row) => row.classList.add('is-skipped'));
			if (request.stop >= firstInTransaction) {
				tx.classList.add('is-rolled-back');
				txLabel.textContent = 'One transaction, rolled back';
			}
			status.textContent = request.status;
			status.classList.toggle('is-refused', request.stop >= 0);
			why.textContent = request.why;
		});
	};

	buttons.forEach((button) => button.addEventListener('click', () => {
		buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
		play(requests[button.dataset.request]);
	}));
	trace.querySelector('.trace__choices').hidden = false;
})();
