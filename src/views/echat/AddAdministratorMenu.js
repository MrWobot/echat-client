import i from '../../ui_core/i';
import E from '../../ui_core/E';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import FieldType from '../../enums/FieldType';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import IconField from '../../components/IconField';
import OrderedItems from '../../tippler_ui/OrderedItems';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MultimediaSubType from '../../enums/MultimediaSubType';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import Administrators from './Administrators';
import UserSelectionField  from '../users/UserSelectionField';
import UsernameSearch  from './UsernameSearch';
import '../../components/MenuWithHeader.css';
import './AddAdministratorMenu.scss';
export default class AddAdministratorMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'add-administrator-menu',
			title:'Add Administrator', 
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		const disposes = this._disposes;
		this._userSelectionField = new UserSelectionField({model:model.userSelectionField});
		this._multiSelectPrivilages = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				propertyNameItems:'allPrivilages', propertyNameSelectedValues:'selectedPrivilages'});
		[this._userSelectionField, this._multiSelectPrivilages]
			.forEach(e=>this._innerElement.appendChild(e.element));
		const addButton = _createImageHoverTextButton(
			i('AddAdministrator'), i('AddAdministratorHover'),
			'add-button', model.add, disposes, 'Add');
		this._innerElement.appendChild(addButton);
		this._additionalElements = [UsernameSearch.instance.element, this._multiSelectPrivilages.itemsElement];
		PropertyBindingFactory.standard(this, model, 'filledIn', (value)=>{
			_addElseRemoveClass(value, 'filled-in', this._menuElement);
		});
		PropertyBindingFactory.standard(this, model, 'busy', (value)=>{
			_addElseRemoveClass(value, 'busy', this._menuElement);
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._multiSelectPrivilages.dispose();
		this._userSelectionField.dispose();
		this.myBindings.dispose();
	}
}