import i from '../ui_core/i';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import _createImageTextButton from '../ui_core/_createImageTextButton';
import _createImageHoverNotificationTextButton from '../components/_createImageHoverNotificationTextButton';
import _createImageHoverTextButton from '../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import ClickedOffManager from '../ui_core/ClickedOffManager';
import isNullOrUndefined from '../core/isNullOrUndefined';
import PageKeys from '../core/PageKeys';
import KeyCode from '../enums/KeyCode';
import HandledManager from '../core/HandledManager';
import './DropDownMenuBase.scss';
export default class DropDownMenuBase{
	constructor({model, noClickOffOns, propertyNameVisible}){
		const disposes = [];
		this._disposes = disposes;
		this._dropDownVisible = this._dropDownVisible.bind(this);
		this._handlekeys = this._handlekeys.bind(this);
		this._hide = this._hide.bind(this);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('drop-down-menu');
		this._propertyBindingDropDownVisible = PropertyBindingFactory.standard(
			this, model, propertyNameVisible, this._dropDownVisible);
		this._clickedOffManager = new ClickedOffManager({
			element:this._element, hide:this._hide, additionalElements:noClickOffOns});
		this._buttons = [];
		this._createButton = (imgSrc, imgHover, className, method, 
			text, imgNotification, propertyNameHasNotification)=>{
			const callback = ()=>{
				this._propertyBindingDropDownVisible.set(false);
				method();
			};
			const button = propertyNameHasNotification
				?_createImageHoverNotificationTextButton(
					imgSrc, imgHover, imgNotification, this, model, propertyNameHasNotification, 
					className, callback, disposes, text, true)
				:_createImageHoverTextButton(
					imgSrc, imgHover, className, callback, disposes, text, true);
			button.addEventListener('focus', ()=>{this._focussedButton = button;});
			button.classList.add('option-button');
			this._buttons.push(button);
			return button;
		};
	}
	_hide(){
		this._focussedButton = null;
		this._propertyBindingDropDownVisible.set(false);
	}
	_dropDownVisible(value){
		_addElseRemoveClass(value, 'visible', this._element);
		if(this._disposeKeysRegistration)
			this._disposeKeysRegistration();
		if(value){
			this._clickedOffManager.register();
			this._disposeKeysRegistration = PageKeys.instance.registerKeyDown(this._handlekeys);
		}
	}
	get element(){
		return this._element;
	}
	dispose(){
		this.myBindings.dispose();
		this._disposes.forEach(d=>d());
	}
	_handlekeys({keyCode}){
		if(HandledManager.handledKeyCode(keyCode))return;
		switch(keyCode){
			case KeyCode.ESC:
				this._hide();
				break;
			case KeyCode.ARROW_DOWN:
			case KeyCode.ARROW_RIGHT:
				{	
					if(isNullOrUndefined(this._focussedButton)){
						this._buttons[0].focus();
						break;
					}
					let nextIndex = this._buttons.indexOf(this._focussedButton)+1;
					if(nextIndex>=this._buttons.length)
						nextIndex=0;
					this._buttons[nextIndex].focus();
				}
				break;
			case KeyCode.ARROW_UP:
			case KeyCode.ARROW_LEFT:
				{
					if(isNullOrUndefined(this._focussedButton)){
						this._buttons[this._buttons.length-1].focus();
						break;
					}
					let nextIndex = this._buttons.indexOf(this._focussedButton)-1;
					if(nextIndex<0)
						nextIndex=this._buttons.length-1;
					this._buttons[nextIndex].focus();
				}
				break;
		}
	}
}