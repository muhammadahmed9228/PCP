import ucmp from './ucmp/index.js';
import amp from './amp/index.js';
import omp from './omp/index.js';
import form2a from './form2a/index.js';
import form2b from './form2b/index.js';

const sheets = [ucmp, amp, omp, form2a, form2b];
export const getSheet = key => sheets.find(sheet => sheet.key === key);
