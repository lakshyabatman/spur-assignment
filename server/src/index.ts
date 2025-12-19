import { env } from "./env.js";
import { createServer } from "./server.js";

const app = createServer();
const port = env.PORT;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
