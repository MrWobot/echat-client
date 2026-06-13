import ExtendableError from './ExtendableError';
import isNullOrUndefined from '../core/isNullOrUndefined';
import MultimediaFailedReason from '../enums/MultimediaFailedReason';
export default class MultimediaError extends ExtendableError {
	constructor(failedReason, innerError){
		super(MultimediaFailedReason.getDescription(failedReason), innerError);
		this.failedReason = failedReason;
	}
}