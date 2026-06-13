import CLOCK_NO_HANDS_ICON from '../icons/ClockNoHands.png';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './AccountButton.css';
export default class AccountButton {
    constructor({model, disposes, methodNameClick}) {
		this._element = E.div('account-button'); 
		this._textElement = E.div('text');
		this._textElement.innerHTML = model.initials;
		this._element.appendChild(this._textElement);
		this._methodClick = model[methodNameClick];
		this._element.addEventListener('click', this._methodClick);
		disposes.push(()=>this._element.removeEventListener('click', this._methodClick));
		PropertyBindingFactory.standard(this, model, 'initials', (value)=>this._textElement.innerHTML = value);
	}
	get element(){
		return this._element;
	}
}