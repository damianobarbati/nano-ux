(() => {
	const root = document.documentElement;
	const script = document.currentScript;
	let theme = script && script.getAttribute("data-default-theme");

	try {
		const storage = localStorage;

		const key =
			storage.getItem("nano-ux-theme") === null
				? "nano-ui-theme"
				: "nano-ux-theme";

		const saved = storage.getItem(key);
		const selectedAt = Number(storage.getItem(`${key}-selected-at`));
		const date = new Date(selectedAt);

		const expired =
			selectedAt > 0 &&
			date.getHours() < 3 &&
			Date.now() >= date.setHours(3, 0, 0, 0);

		if (
			!expired &&
			(saved === "light" || saved === "dark" || saved === "system")
		) {
			theme = saved;
		}
	} catch {}

	root.classList.toggle("light", theme === "light");
	root.classList.toggle("dark", theme === "dark");
})();
