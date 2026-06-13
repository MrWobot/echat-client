import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import _createTextButton from '../ui_core/_createTextButton';
import OnlineIndicator from './OnlineIndicator';
//import AndroidButton from './AndroidButton';
//import IphoneButton from './IphoneButton';
import NativeAPI from '../api/NativeAPI';
import './Footer.css';
export default class Footer {
    constructor({
		contact, model, methodNameShowContact, 
		methodNameShowPrivacyPolicy, methodNameShowCookiePolicy
	}) {
		const disposes = [];
		this._disposes = disposes;
		const useMouseDown = true;
		this._element = E.div('footer');
		this._onlineIndicator = new OnlineIndicator();
		this._element.appendChild(this._onlineIndicator.element);
		
		this._textFieldsElement = E.div('text-fields');
		let cookiePolicyButton;
		[_createTextButton({
			className:'contact',
			callback:model[methodNameShowContact], 
			disposes, 
			useMouseDown, 
			text:'contact'}),
		_createTextButton({
			className:'privacy-policy-button',
			callback:model[methodNameShowPrivacyPolicy], 
			disposes, 
			useMouseDown, 
			text:'privacy policy'}),
		(cookiePolicyButton =	_createTextButton({
			className:'cookie-policy-button',
			callback:model[methodNameShowCookiePolicy], 
			disposes, 
			useMouseDown, 
			text:'cookies'}))]
		.forEach(e=>this._textFieldsElement.appendChild(e));
		cookiePolicyButton.classList.add('cookie-policy');
		this._element.appendChild(this._textFieldsElement);
		if(!NativeAPI.isNative){
			//this._element.appendChild(new AndroidButton().element);
			//this._element.appendChild(new IphoneButton().element);
		}
	}
	get element(){
		return this._element;
	}
}