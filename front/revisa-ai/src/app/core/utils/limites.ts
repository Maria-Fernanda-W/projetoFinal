/** Limites iguais aos validados pela API. */
export const KM_MAXIMO = 9_999_999;
export const VALOR_MAXIMO = 9_999_999.99;

/** Padrão antigo (ABC1234 ou ABC-1234) e Mercosul (ABC1D23). */
export const FORMATO_PLACA = /^\s*[A-Za-z]{3}-?[0-9][A-Za-z0-9][0-9]{2}\s*$/;
