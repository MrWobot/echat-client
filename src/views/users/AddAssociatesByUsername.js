import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import E from '../../ui_core/E';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import UserSelectionField from './UserSelectionField';
import Button  from '../../tippler_ui/Button';
import 	'./AddAssociatesByUsername.css';
export default class AddAssociatesByUsername{
	constructor({model, disposes}){
		this._model = model;
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		this._element = E.div('by-username');
		const innerElement = E.div('inner');
		this._element.appendChild(innerElement);
		this._userSelectionField = new UserSelectionField({model:model.userSelectionField});
		this._associateTypesMultiSelect = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				propertyNameItems:'associateTypes', propertyNameSelectedValues:'selectedAssociateTypes'});
		this._sendUserInviteButton = new Button({
			model, disposes,
			className:'invite-button',
			model,
			img:i('Sent'), imgHovering:i('SentHover'),
			 imgDisabled:i('Sent'),
			propertyNameDisabled:'notFilledIn',  
			click:model.clickedSendUserInvite, text :'Send'
		});
		const append = (element)=>innerElement.appendChild(element);
		append(this._userSelectionField.element);
		append(this._associateTypesMultiSelect.element);
		append(this._sendUserInviteButton.getElement());
		this._children = [this._userSelectionField, this._associateTypesMultiSelect, this._sendUserInviteButton];
		//PropertyBindingFactory.standard(this, model, 'showSearchResults', this._showUsernameSearchResultsChanged);
		
	}
	get element(){
		return this._element;
	}
	/*
	_showUsernameSearchResultsChanged(value){
		_addElseRemoveClass(value, 'show-results', this._searchResultUsersElement);
		if(value){
			this._clickedOffManager.register();
			const rect =  getAbsoluteRectangle(this._usernameField);
			const maxHeight = document.body.offsetHeight - (40+rect.t+rect.h);
			this._searchResultUsersElement.style.maxHeight =`${maxHeight}px`;
		}
	}*/
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this._children.forEach(c=>c.dispose&&c.dispose());
	}
}