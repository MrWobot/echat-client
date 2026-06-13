import ExtendableError from './ExtendableError';
import isNullOrUndefined from '../core/isNullOrUndefined';
import FilesRelayFailedReason from '../enums/FilesRelayFailedReason';
export default class FilesRelayError extends ExtendableError {
	constructor(failedReason, innerError){
		super(FilesRelayFailedReason.getDescription(failedReason), innerError);
		this.failedReason = failedReason;
	}
}