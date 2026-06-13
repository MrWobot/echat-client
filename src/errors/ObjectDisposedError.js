import ExtendableError from './ExtendableError';
import isNullOrUndefined from '../core/isNullOrUndefined';
export default class ObjectDisposedError extends ExtendableError {
	constructor(innerError){
		super('Object disposed', innerError);
	}
}