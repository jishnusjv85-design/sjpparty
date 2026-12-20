export default {
  build: { outDir: "dist", emptyOutDir: true },
  define: {
    "import.meta.env.SJPP_OFFLINE": JSON.stringify(
      !process.env.SJPP_API_ORIGIN,
    ),
  },
};
