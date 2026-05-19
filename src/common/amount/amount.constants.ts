export const AMOUNT_PRECISION = 10;
export const AMOUNT_SCALE = 2;
export const AMOUNT_MIN = 0;
export const AMOUNT_MAX = 99999999.99;
export const AMOUNT_EXACT_DECIMALS_PATTERN = /^\d+(\.\d{1,2})?$/;
export const AMOUNT_INVALID_MESSAGE =
  `金额必须是数字，最多保留${AMOUNT_SCALE}位小数，范围 ${AMOUNT_MIN} - ${AMOUNT_MAX}，超过${AMOUNT_SCALE}位小数请自行舍入后再提交`;
export const AMOUNT_INPUT_EXAMPLE = 99.99;
export const AMOUNT_RESPONSE_EXAMPLE = '99.99';
