import i from '../ui_core/i';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import Footer from '../components/Footer';
import Popup from '../tippler_ui/Popup';
import _createImageButton from '../ui_core/_createImageButton';
import './ContactPopup.css';
export default class ContactPopup{
    constructor({email, model, propertyNameVisible}) {
		const disposes = [];
		this.disposes = disposes;
		this._emailField = this._emailField.bind(this);
		this._visibleChanged = this._visibleChanged.bind(this);
		this._element = E.div('contact-popup');
		this._popup = new Popup({
			element:this._element,
			model, propertyNameVisible
		});
		document.body.appendChild(this._element);
		
		this._titleElement = E.div('title');
		this._titleElement.textContent  = 'Contact';
		this._buttonClose = _createImageButton(i('Close2'), ['small-button', 'button-close'], this._popup.hide, disposes);
		this._topRowElement = E.div('top-row');
		this._topRowElement.appendChild(this._titleElement);
		this._topRowElement.appendChild(this._buttonClose);
		this._element.appendChild(this._topRowElement);
		
		[
			this._emailField('General:', 'contact@onestonesolutions.com'),
			this._emailField('Bug Reporting:', 'bugs@onestonesolutions.com'),
			this._emailField('Feedback:', 'feedback@onestonesolutions.com')
		]
			.forEach(e=>this._element.appendChild(e));
			
		this._phoneKeyElement = E.div('key');
		this._phoneValueElement = E.div('value');
		this._phoneElement = E.div('phone');
		this._phoneElement.appendChild(this._phoneKeyElement);
		this._phoneElement.appendChild(this._phoneValueElement);
		this._element.appendChild(this._phoneElement);
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
	}
	get element(){
		return this._element;
	}
	_visibleChanged(value){
		if(value)
			this._popup.show();
		else
			this._popup.hide();
	}
	_emailField(key, email){
		const keyElement = E.div('key');
		keyElement.textContent =key;
		const valueElement = E.a('value');
		valueElement.textContent =email;
		valueElement.href='mailto:'+email;
		const emailElement = E.div('email');
		emailElement.appendChild(keyElement);
		emailElement.appendChild(valueElement);
		return emailElement;
	}
}