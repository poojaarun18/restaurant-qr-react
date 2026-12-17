import app from './app.js';
import { dataStore } from './dataStore.js';

const PORT = Number(process.env.PORT) || 5050;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://localhost:${PORT} (database: ${dataStore.getBackendName()})`);
});
