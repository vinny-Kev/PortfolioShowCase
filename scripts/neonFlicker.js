// Neon-sign flicker for the landing page name. Splits the h1 into letters and briefly drops one or two at random.
// The h1 keeps its text and gets an aria-label; without JavaScript or with reduced motion it stays a plain heading.
(() => {
	const heading = document.querySelector('h1[data-neon]');
	if (!heading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const text = heading.textContent.trim();
	heading.setAttribute('aria-label', text);
	heading.textContent = '';

	const letters = [];
	text.split(' ').forEach((word, i, words) => {
		const wordEl = document.createElement('span');
		wordEl.className = 'neon-word';
		wordEl.setAttribute('aria-hidden', 'true');
		for (const ch of word) {
			const letter = document.createElement('span');
			letter.textContent = ch;
			wordEl.append(letter);
			letters.push(letter);
		}
		heading.append(wordEl);
		if (i < words.length - 1) heading.append(' ');
	});

	const rand = (min, max) => min + Math.random() * (max - min);

	const flicker = (letter) => {
		letter.style.setProperty('--flicker-ms', `${Math.round(rand(450, 1100))}ms`);
		letter.classList.remove('is-flickering');
		void letter.offsetWidth; // restart the animation if this letter is picked again while it is still running
		letter.classList.add('is-flickering');
		letter.addEventListener('animationend', () => letter.classList.remove('is-flickering'), { once: true });
	};

	const tick = () => {
		const i = Math.floor(rand(0, letters.length));
		flicker(letters[i]);
		// Now and then a neighbour goes with it, like a tired tube.
		if (Math.random() < 0.25 && letters[i + 1]) setTimeout(() => flicker(letters[i + 1]), rand(40, 160));
		setTimeout(tick, rand(600, 2800));
	};

	setTimeout(tick, 900);
})();
