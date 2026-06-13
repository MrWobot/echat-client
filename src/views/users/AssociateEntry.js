import i from '../../ui_core/i';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import AssociateEntryBase from './AssociateEntryBase';
export default class AssociateEntry extends AssociateEntryBase{
	constructor(params){
		super(params);
		const {model, uneditable} = params;
		const disposes =  this._disposes;
		if(!uneditable){
			const removeAssociateButton = _createImageHoverButton(i('Cross3'), 
					i('Cross'), 'reject', model.removeAssociate, disposes);
			this._rhsElement.appendChild(removeAssociateButton);
		}
	}
}