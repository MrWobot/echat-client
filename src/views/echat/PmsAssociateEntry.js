import i from '../../ui_core/i';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import AssociateEntryBase from '../users/AssociateEntryBase';
import './PmsAssociateEntry.scss';
export default class PmsAssociateEntry extends AssociateEntryBase{
	constructor(params){
		super(params);
		const {model, uneditable} = params;
		const disposes =  this._disposes;
		const {element} = this;
		element.classList.add('pms-associate-entry');
		element.addEventListener('click', model.pm);
	}
}