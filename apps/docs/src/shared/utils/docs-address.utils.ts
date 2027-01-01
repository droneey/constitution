import { DOCS_ROUTE } from '../constants';

const docsAddress = new RegExp(`^${DOCS_ROUTE}(?:[/?#]|$)`);

export const checkIsDocsAddress = (address: string): boolean => docsAddress.test(address);
