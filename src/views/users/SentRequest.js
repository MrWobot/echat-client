import i from '../../ui_core/i';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import AssociateEntryBase  from './AssociateEntryBase';
export default class SentRequest extends AssociateEntryBase{
	constructor(params){
		super(params);
		const {model} = params;
		const disposes =  this._disposes;
		const cancelButton = _createImageHoverButton(i('Cross3'), 
				i('Cross'), 'reject', model.cancelRequest, disposes);
		this._rhsElement.appendChild(cancelButton);
	}
}