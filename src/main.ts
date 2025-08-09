import { mount } from "svelte"
import "./app.css"
import App from "./App.svelte"

declare global {
	type ToastType = "success" | "error" | "warning" | "info"

	interface Toast {
		id: number
		type: ToastType
		title: string
		message: string
		duration?: number
	}

	interface PickerEvent {
		color: any | null;
		hsv: HSVA | null;    // HSV with floats for saturation/value, int for hue (but number covers all)
		rgb: RGBAInt | null; // Integer-based RGB(A) – rounded vibe
		hex: string | null;  // Hex string: The classic #RRGGBB shortcut
	}

	interface RGBAFloat {
		r: number; // Red channel (e.g., 71.515...)
		g: number; // Green channel
		b: number; // Blue channel
		a: number; // Alpha (0-1 opacity)
	}

	interface HSVA {
		h: number; // Hue (0-360 typically)
		s: number; // Saturation percentage
		v: number; // Value/Brightness percentage
		a: number; // Alpha
	}

	interface RGBAInt {
		r: number; // Red (0-255)
		g: number; // Green
		b: number; // Blue
		a: number; // Alpha (0-1, but often 1)
	}

}

const app = mount(App, {
	target: document.getElementById("app")!,
})

export default app
