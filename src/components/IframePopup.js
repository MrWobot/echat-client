import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import Popup from '../tippler_ui/Popup';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import './IframePopup.css';
export default class IframePopup{
    constructor(params) {
		this._params = params;
		const {model, propertyNameVisible}=params;
		this._disposes = [];
		this._generate = this._generate.bind(this);
		this._visibleChanged = this._visibleChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('iframe-popup');
		this._popup = new Popup({
			element:this._element,
			model, 
			propertyNameVisible
		});
		if(propertyNameVisible)
			this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
	}
	show(){
		this._generate();
		this._element.classList.add('visible');
	}
	hide(){
		if(this._element)
			this._element.classList.remove('visible');
	}
	_visibleChanged(value){
		if(value)
			this.show();
		else
			this.hide();
	}
	_generate(){
		if(this._tabElement)return;
		const {className, src, iconClose, iconCloseHover, model,
			propertyNameVisible, title} = this._params;
		if(className)
			this._element.classList.add(className);
		this._tabElement = E.div('tab');
		const titleElement = E.div('title');
		titleElement.textContent = title;
		const buttonClose = _createImageHoverButton(
			iconClose,
			iconCloseHover, 
			'button-close', 
			this._propertyBindingVisible
			?()=>this._propertyBindingVisible.set(false)
			:this.hide, 
			this._disposes, 
			true
		);
		this._tabElement.appendChild(titleElement);
		this._tabElement.appendChild(buttonClose);
		this._element.appendChild(this._tabElement);
		this._iframeElement = E.iframe('content');
		this._iframeElement.src = src;
		this._element.appendChild(this._iframeElement);
		document.body.appendChild(this._element);
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}