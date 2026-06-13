import eventEnable from '../core/eventEnable';
import HashBuilder from '../core/HashBuilder';
import isNullOrUndefined from '../core/isNullOrUndefined';
import FlagsHelper from '../helpers/FlagsHelper';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import AssociateTypesFieldEntry from './AssociateTypesFieldEntry';
import E from '../ui_core/E';
import ClickedOff from '../ui_core/ClickedOff';
import _createImageButton from '../ui_core/_createImageButton';
import i from '../ui_core/i';
import './AssociateTypesField.css';
export default class AssociateTypesField{
	constructor({model, propertyNameAssociateTypes, methodNameEdit}){
		const disposes = [];
		this._disposes = disposes;
		this._edit = model[methodNameEdit];
		this._associateTypesChanged= this._associateTypesChanged.bind(this);
		this._expand= this._expand.bind(this);
		this._shrink= this._shrink.bind(this);
		this._setExpanded= this._setExpanded.bind(this);
		this.dispose= this.dispose.bind(this);
		this._element = E.div('associate-types-field');
		this._buttonExpand = _createImageButton(i('ReduceSouthEast'), 'expand-button', this._expand, disposes);
		this._entriesElement = E.div('entries');
		this._element.appendChild(this._entriesElement);
		if(this._edit){
			this._buttonEdit = _createImageButton(i('Edit'), 'edit-button', this._edit, disposes);
			this._element.appendChild(this._buttonEdit);
		}
		this._propertyBindingAssociateTypes = PropertyBindingFactory.standard(this, model, propertyNameAssociateTypes, this._associateTypesChanged);
		this._element.appendChild(this._buttonExpand);
	}
	get element(){
		return this._element;
	}
	_associateTypesChanged(value){
		this._entries?.forEach(entry=>this._entriesElement.removeChild(entry.element));
		if(isNullOrUndefined(value)){
			this._entries = null;
			return;
		}
		if(typeof(value)==='numer'){
			value = FlagsHelper.toArray(value);
		}
		this._entries = value.map(associateType=> new AssociateTypesFieldEntry(associateType));
		this._entries.sort((a, b)=>a.string.localeCompare(b.string));
		this._entries.forEach(entry=>this._entriesElement.appendChild(entry.element));
	}
	_expand(){
		this._setExpanded(true);
	}
	_shrink(){
		this._setExpanded(false);
	}
	_setExpanded(value){
		if(this._clickedOffHandle){
			this._clickedOffHandle.dispose();
		}
		if(value){
			this._clickedOffHandle = ClickedOff.register(this._element, this._shrink);
			this._element.classList.add('expanded');
			return;
		}
		this._clickedOffHandle = null;
		this._element.classList.remove('expanded');
	}
	dispose(){
		this.myBindings?.dispose();
		this._disposes.forEach(d=>d());
	}
}