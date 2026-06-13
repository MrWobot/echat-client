import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _createButton  from '../../ui_core/_createButton';
import AccountButton  from '../../components/AccountButton';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import AcceptAssociateRequestButton  from '../../components/AcceptAssociateRequestButton';
import RejectAssociateRequestButton  from '../../components/RejectAssociateRequestButton';
import CounterAssociateRequestButton  from '../../components/CounterAssociateRequestButton';
import CancelAssociateRequestButton  from '../../components/CancelAssociateRequestButton';
import AlterAssociateRequestButton  from '../../components/AlterAssociateRequestButton';
import AssociateEntryType  from '../../enums/AssociateEntryType';
import EditableTextBlock  from '../../tippler_ui/EditableTextBlock';
import TextBlock  from '../../tippler_ui/TextBlock';
import AboutAssociate  from './AboutAssociate';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _createAvatar from '../../components/_createAvatar';
import './AssociateEntryBase.scss';
export default class AssociateEntry{
	constructor({model, uneditable}){
		this._model = model;
		this._loadUserProfile = model.loadUserProfile?model.loadUserProfile:()=>console.error('No loadUserProfile provided');
		const disposes =  (this._disposes = []);
		this.dispose= this.dispose.bind(this);
		this._element = E.div('associates-entry');
		this._middleElement = E.div('middle');
		this._avatarElement = _createAvatar(model.userProfileSummary, disposes);
		this._element.appendChild(this._avatarElement);
		this._element.appendChild(this._middleElement);
		this._topElement = E.div('top');
		this._topElement.textContent = model.username;
		this._bottomElement = E.div('bottom');
		this._middleElement.appendChild(this._topElement);
		this._middleElement.appendChild(this._bottomElement);
		this._associateTypeEditableTextBlock = !uneditable?new EditableTextBlock({
				model, 
				className:'associate-type-string',
				propertyNameText:'associateTypesString', 
				methodNameEdit:'alter'
			}):new TextBlock({
				className:'associate-type-string',
				propertyName:'associateTypesString', 
				model
			});
		this._bottomElement.appendChild(this._associateTypeEditableTextBlock.element);
		this._rhsElement = E.div('rhs');
		this._element.appendChild(this._rhsElement);
		
		//this._propertyBindingEditing = PropertyBindingFactory.standard(this, model, 'editing', this._editingChanged);
		//this._element.addEventListener('mousedown', this._loadUserProfile);
	}
	/*
	_editingChanged(value){
		if(value)
			this._element.classList.add('editing');
		else
			this._element.classList.remove('editing');
	}*/
	get element(){
		return this._element;
	}
	dispose(){
		this._element.removeEventListener('mousedown', this._loadUserProfile);
		this._editableTextBlock?.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}