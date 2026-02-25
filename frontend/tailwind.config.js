/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#030712",
                surface: "#0f172a",
                primary: "#6366f1",
            },
            backgroundImage: {
                'premium-gradient': "linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)",
            }
        },
    },
    plugins: [],
}
