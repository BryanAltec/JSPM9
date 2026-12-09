// Basic mobile detection (user agent + small viewport heuristic)
function ccIsMobile() {
	try {
		const ua = navigator.userAgent || '';
		const byUA = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
		const bySize = Math.min(window.innerWidth, window.innerHeight) < 768;
		return byUA || bySize;
	} catch {
		return false;
	}
}

// Helpers to show/hide the full-screen overlay from cc-missing.js
function ccShowOverlayFor(status) {
	const api = (typeof globalThis !== 'undefined' && globalThis.CCMissingOverlay) ? globalThis.CCMissingOverlay : null;
	// Do not show overlay on mobile devices
	if (ccIsMobile()) return;
	if (!api?.show) return;
	let title = '';
	let html = '';
	if (status === 'closed' || status === 'notinstalled') {
		title = 'Altec Cloud Connector is not running';
		html = '<p>Please install or start the Altec Cloud Connector and reload this page.</p>' +
			   '<p><a href="https://www.altec-connect.nl/wp-includes/cloudconnector/V8/cloudconnector8-8.0.0.0-win.exe" target="_blank" rel="noopener noreferrer">Download the Altec CloudConnector</a></p>';
	} else if (status === 'blocked') {
		title = 'Access blocked by Altec Cloud Connector';
		html = '<p>This site is blocked in the Connector settings. Allow this site in the Connector and reload.</p>';
	} else if (status === 'certificate') {
		title = 'TLS/SSL certificate error';
		html = '<p>A TLS/SSL certificate error prevented the secure WebSocket connection to Cloud Connector.</p>';
	} else if (status === 'connection') {
		title = 'Cloud Connector connection error';
		html = '<p>A network error prevented the WebSocket connection (firewall, DNS, or client not reachable).</p>';
	} else if (status === 'sslmismatch') {
		title = 'SSL mode mismatch';
		html = '<p>This page uses wss:// but the Client App SSL setting does not match (or the reverse). Align start(secure) with the Client App SSL setting.</p>';
	}
	if (title) api.show({ title, html, dismissible: true });
}

function ccHideOverlay() {
	const api = (typeof globalThis !== 'undefined' && globalThis.CCMissingOverlay) ? globalThis.CCMissingOverlay : null;
	api?.hide?.();
}

function ccGetSocketStatusElement() {
	let el = document.getElementById('socketStatus');
	if (el) return el;

	const toolbarActions = document.querySelector('.toolbar-actions') || document.querySelector('.page-toolbar');
	if (!toolbarActions) return null;

	el = document.createElement('div');
	el.id = 'socketStatus';
	el.className = 'socket-status is-closed';
	el.setAttribute('aria-live', 'polite');
	el.textContent = 'closed';
	toolbarActions.prepend(el);
	return el;
}

function ccNormalizeStatus(status) {
	if (status === 'connected' || status === 'open') return 'connected';
	if (status === 'blocked') return 'blocked';
	if (status === 'connecting' || status === 'waiting') return 'connecting';
	if (status === 'notinstalled') return 'notinstalled';
	if (status === 'certificate') return 'certificate';
	if (status === 'connection') return 'connection';
	if (status === 'sslmismatch' || status === 'ssl_mode_mismatch') return 'sslmismatch';
	return 'closed';
}

function ccStatusLabel(status) {
	switch (ccNormalizeStatus(status)) {
		case 'connected': return 'connected';
		case 'blocked': return 'blocked';
		case 'connecting': return 'connecting';
		case 'notinstalled': return 'not installed';
		case 'certificate': return 'cert error';
		case 'connection': return 'conn error';
		case 'sslmismatch': return 'ssl mismatch';
		default: return 'closed';
	}
}

function ccStatusClass(status) {
	switch (ccNormalizeStatus(status)) {
		case 'connected': return 'is-connected';
		case 'blocked': return 'is-blocked';
		case 'connecting': return 'is-connecting';
		case 'notinstalled':
		case 'certificate':
		case 'connection':
		case 'sslmismatch':
			return 'is-blocked';
		default: return 'is-closed';
	}
}

/**
 * Map JSPM.WSStatus to UI + overlays.
 * Possible websocket_status values:
 * - Open
 * - Closed
 * - Blocked
 * - NotInstalled
 * - CertificateError
 * - ConnectionError
 * - SslModeMismatch (9.0.3+)
 * - WaitingForUserResponse (treated as connecting)
 */
function jspmWSStatus() {
	const hasJspm = !!(globalThis?.JSPM?.JSPrintManager && globalThis?.JSPM?.WSStatus);
	if (!hasJspm) {
		console.log('JSPM is not installed or not running!');
		statusUpdate('notinstalled');
		ccShowOverlayFor('notinstalled');
		return false;
	}

	const status = JSPM.JSPrintManager.websocket_status;
	const WS = JSPM.WSStatus;

	if (status == WS.Open) {
		console.log('JSPM is running');
		statusUpdate('connected');
		ccHideOverlay();
		return true;
	}

	if (status == WS.Closed) {
		console.log('JSPM websocket connection closed!');
		statusUpdate('closed');
		ccShowOverlayFor('closed');
		return false;
	}

	if (status == WS.Blocked) {
		console.log('JSPM has blocked this website!');
		statusUpdate('blocked');
		ccShowOverlayFor('blocked');
		return false;
	}

	if (WS.WaitingForUserResponse != null && status == WS.WaitingForUserResponse) {
		console.log('JSPM is waiting for a user response in the Client App.');
		statusUpdate('connecting');
		return false;
	}

	if (WS.NotInstalled != null && status == WS.NotInstalled) {
		console.log('JSPM is not installed or not running!');
		statusUpdate('notinstalled');
		ccShowOverlayFor('notinstalled');
		return false;
	}

	if (WS.CertificateError != null && status == WS.CertificateError) {
		console.log('A TLS/SSL certificate error prevented the JSPM WebSocket Secure connection.');
		statusUpdate('certificate');
		ccShowOverlayFor('certificate');
		return false;
	}

	if (WS.ConnectionError != null && status == WS.ConnectionError) {
		console.log('A generic network error prevented the JSPM WebSocket connection (e.g. firewall, DNS failure).');
		statusUpdate('connection');
		ccShowOverlayFor('connection');
		return false;
	}

	if (WS.SslModeMismatch != null && status == WS.SslModeMismatch) {
		console.log('SSL mode mismatch: page wss/ws setting does not match the Client App SSL setting.');
		statusUpdate('sslmismatch');
		ccShowOverlayFor('sslmismatch');
		return false;
	}

	console.log('JSPM websocket status unknown:', status);
	statusUpdate('closed');
	ccShowOverlayFor('closed');
	return false;
}

function statusUpdate(status) {
	const normalized = ccNormalizeStatus(status);
	const label = ccStatusLabel(normalized);
	const el = ccGetSocketStatusElement();
	if (el) {
		el.classList.remove(
			'is-connected',
			'is-closed',
			'is-blocked',
			'is-connecting'
		);
		el.classList.add(ccStatusClass(normalized));
		el.textContent = label;
	}
	if (normalized === 'connected') ccHideOverlay();
	if (normalized === 'connected' && typeof globalThis !== 'undefined' && globalThis.jQuery) {
		globalThis.jQuery('#download-button').hide();
	}
}

// Single-run status check to handle cases where the connector isn't started at all
(function ccRunStatusOnce() {
	if (globalThis.__ccStatusInit) return;
	globalThis.__ccStatusInit = true;
	const run = () => { try { jspmWSStatus(); } catch { /* handled inside jspmWSStatus */ } };
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', run, { once: true });
	} else {
		run();
	}
})();
