import type { RequestHandler } from './$types';

// Endpoint which flags a given landmark or filming location for removal/correction
export const POST: RequestHandler = async ({ request }) => {
	const { domain = 'gibraltar', landmark, reason } = await request.json();
	console.warn(
		'User flagged location for removal/correction',
		JSON.stringify({ domain, reason, landmark })
	);
	return new Response();
};
