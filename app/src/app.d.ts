import type { GibraltarRawMetadata, LocationType as SharedLocationType } from '$lib/types/location';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	// Functional app types
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			metadata: Media.Metadata;
			data?: {
				image?: Buffer;
				video?: Buffer;
			};
		}
		// interface PageState {}
		// interface Platform {}

		// Legacy media metadata types kept compatible with Gibraltar raw manifest
		namespace Media {
			type LocationType = SharedLocationType;
			type Metadata = GibraltarRawMetadata;
		}
	}
}

export {};
