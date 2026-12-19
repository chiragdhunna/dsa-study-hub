import { storage } from '../lib/storage.js';
import { createService, handler } from '../lib/service.js';
export default handler(createService(storage, process.env));
