import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import Storage from '../core/Storage';
import E from '../ui_core/E';
import _createTextButton from '../ui_core/_createTextButton';
import './CookiePopup.css';
const DEFAULT_TEXT ='<span class="inline-title">We use cookies</span> and other tracking technologies to improve your browsing experience on our app/website, to show you personalized content and targeted ads, to analyze our website traffic, and to understand where our visitors are coming from.';
const TITLE = 'We use cookies';
export default class CookiePopup{
	constructor({model, propertyNameVisible, propertyNameUserHasCookiePopupBlockerInstalled}){
		const disposes = [];
		this._disposes = disposes;
		this._acceptAll = this._acceptAll.bind(this);
		this._rejectAll = this._rejectAll.bind(this);
		this._visibleChanged = this._visibleChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		const titleElement = E.div('title');
		titleElement.textContent = TITLE;
		const textElement = E.div('text');
		textElement.innerHTML = DEFAULT_TEXT;
		this._element = E.div('crustulumsis-popup');
		this._element.classList.add('cookie-popup');
		const useMouseDown = true;
		this._acceptAllButton = _createTextButton({
			className:'accept-all-button', 
			callback:this._acceptAll, 
			disposes, 
			useMouseDown,
			text:'Accept All'});
		this._rejectAllButton = _createTextButton({
			className:'reject-all-button',
			callback:this._rejectAll,
			disposes,
			useMouseDown, 
			text:'Reject All'});
		const buttonsElement= E.div('buttons');
		[this._acceptAllButton, this._rejectAllButton]
			.forEach(e=>buttonsElement.appendChild(e));
		[titleElement, textElement, buttonsElement]
			.forEach(e=>this._element.appendChild(e));
		document.body.appendChild(this._element);
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
		
	}
	_acceptAll(){
		this._propertyBindingVisible.set(false);
		Storage.allowAll();
	}
	_rejectAll(){
		this._propertyBindingVisible.set(false);
		Storage.rejectAll();
	}
	_visibleChanged(value){
		if(value)
			this._element.classList.add('visible');
		else
			this._element.classList.remove('visible');
	}
	dispose(){
		document.body.removeChild(this._element);
	}
}