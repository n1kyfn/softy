import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: {
      target: "http://127.0.0.1:8001/openapi.json",
    },
    output: {
      mode: "tags-split",
      target: "src/shared/api/generated/endpoints",
      schemas: "src/shared/api/generated/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/shared/api/api-instance.ts",
          name: "customInstance",
        },
        query: {
          signal: false,
        },
      },
    },
  },
});
