import { useRef, useState } from "react";
import { MenuButton, useShell } from "../shell/Shell";
import { desktopScale } from "../windows";
import "./internet-explorer.css";

const HOME = "/blog";
const ABOUT = "Microsoft Internet Explorer 3.0. This browser only visits adam's home page; links to other sites open in a new window.";

function fullUrl(path: string) {
	return new URL(path, location.origin).href;
}

export function InternetExplorer() {
	const shell = useShell();
	const frame = useRef<HTMLIFrameElement>(null);

	const [history, setHistory] = useState({ entries: [HOME], index: 0 });
	const [address, setAddress] = useState(() => fullUrl(HOME));
	const [loading, setLoading] = useState<string | null>(HOME);

	const canGoBack = history.index > 0;
	const canGoForward = history.index < history.entries.length - 1;

	function load(path: string) {
		setAddress(fullUrl(path));
		setLoading(path);
		frame.current?.contentWindow?.location.replace(path);
	}

	function navigate(input: string) {
		const url = new URL(input, location.href);

		if (url.origin !== location.origin) {
			window.open(url.href, "_blank", "noopener,noreferrer");
			return;
		}

		const path = url.pathname + url.search + url.hash;
		setHistory(({ entries, index }) => ({ entries: [...entries.slice(0, index + 1), path], index: index + 1 }));
		load(path);
	}

	function step(delta: number) {
		const index = history.index + delta;
		setHistory({ ...history, index });
		load(history.entries[index]);
	}

	function stop() {
		frame.current?.contentWindow?.stop();
		setLoading(null);
	}

	function refresh() {
		setLoading(history.entries[history.index]);
		frame.current?.contentWindow?.location.reload();
	}

	function onFrameLoad() {
		setLoading(null);

		frame.current?.contentWindow?.addEventListener("click", (event) => {
			const link = (event.target as Element).closest("a");
			if (!link) return;

			const samePage = link.origin === location.origin && link.pathname === frame.current?.contentWindow?.location.pathname;
			if (samePage && link.hash) return;

			event.preventDefault();
			event.stopPropagation();
			navigate(link.href);
		}, true);

		frame.current?.contentWindow?.addEventListener("mousemove", (event) => {
			const page = frame.current!;
			const rect = page.getBoundingClientRect();
			const scale = desktopScale();

			document.dispatchEvent(new MouseEvent("mousemove", {
				clientX: rect.left + (page.clientLeft + event.clientX) * scale,
				clientY: rect.top + (page.clientTop + event.clientY) * scale,
			}));
		}, { passive: true });
	}

	return (
		<div className="shell-browser ie" aria-label="Internet Explorer">
			<div className="shell-menubar" role="menubar" aria-label="Internet Explorer menus">
				<MenuButton label="View" commands={[
					{ label: "Stop", disabled: !loading, action: stop },
					{ label: "Refresh", action: refresh },
				]} />
				<MenuButton label="Go" commands={[
					{ label: "Back", disabled: !canGoBack, action: () => step(-1) },
					{ label: "Forward", disabled: !canGoForward, action: () => step(1) },
					"separator",
					{ label: "Start Page", action: () => navigate(HOME) },
				]} />
				<MenuButton label="Help" commands={[
					{ label: "About Internet Explorer", action: () => shell.notice(ABOUT, "about internet explorer") },
				]} />
			</div>

			<div className="shell-toolbar ie__toolbar" role="toolbar" aria-label="Navigation">
				<button type="button" disabled={!canGoBack} onClick={() => step(-1)}>◄ Back</button>
				<button type="button" disabled={!canGoForward} onClick={() => step(1)}>Forward ►</button>
				<button type="button" disabled={!loading} onClick={stop}>Stop</button>
				<button type="button" onClick={refresh}>Refresh</button>
				<button type="button" onClick={() => navigate(HOME)}>Home</button>
				<img
					className={loading ? "ie__throbber ie__throbber--busy" : "ie__throbber"}
					src="/icons/internet.webp"
					alt=""
					width={16}
					height={16}
					draggable={false}
				/>
			</div>

			<form
				className="ie__address"
				onSubmit={(event) => {
					event.preventDefault();
					navigate(address);
				}}
			>
				<label htmlFor="ie-address">Address</label>
				<input
					id="ie-address"
					className="chrome-sunken"
					value={address}
					spellCheck={false}
					onChange={(event) => setAddress(event.target.value)}
					onFocus={(event) => event.target.select()}
				/>
			</form>

			<iframe ref={frame} className="ie__page chrome-sunken" src={HOME} title="Web page" onLoad={onFrameLoad} />

			<div className="shell-status" aria-live="polite">
				<span>{loading ? `Opening page ${fullUrl(loading)}...` : "Done"}</span>
			</div>
		</div>
	);
}
