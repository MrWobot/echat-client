import ExtendableError from './ExtendableError';
export default class NoFileSelectedError extends ExtendableError {
	constructor(innerError){
		super(innerError);
	}
}
window.NoFileSelectedError = NoFileSelectedError;