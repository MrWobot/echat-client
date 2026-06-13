import ExtendableError from './ExtendableError';
export default class NotImplementedError extends ExtendableError {
	constructor(message, innerError){
		super(message?message:'Not implemented', innerError);
	}
}