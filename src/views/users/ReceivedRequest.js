import i from '../../ui_core/i';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import AssociateEntryBase  from './AssociateEntryBase';
export default class ReceivedRequest extends AssociateEntryBase{
	constructor(params){
		super(params);
		const {model} = params;
		const disposes =  this._disposes;
		const acceptButton = _createImageHoverButton(i('Tick2'), 
				i('Tick'), 'accept', model.acceptRequest, disposes);
		this._rhsElement.appendChild(acceptButton);
		const rejectButton = _createImageHoverButton(i('Cross3'), 
				i('Cross'), 'reject', model.rejectRequest, disposes);
		this._rhsElement.appendChild(rejectButton);
	}
}