import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: [
      "@rainbow-me/rainbowkit",
      "wagmi",
      "viem",
      "@walletconnect/ethereum-provider",
      "@walletconnect/utils",
    ],
  },
});
