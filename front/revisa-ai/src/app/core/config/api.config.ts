import { isDevMode } from '@angular/core';

/** Endereço do back publicado, sem barra no final. Ex.: https://revisaai-api.onrender.com */
const API_PUBLICADA = 'https://revisaai-api-2any.onrender.com';

/**
 * Na sua máquina (npm start) fica vazio e o proxy.conf.json encaminha /api para
 * http://localhost:8080. No build de publicação (npm run build) usa o endereço acima.
 */
export const API_BASE_URL = isDevMode() ? '' : API_PUBLICADA;
