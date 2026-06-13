import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import i from '../ui_core/i';
import ClickedOffManager from '../ui_core/ClickedOffManager';
import isNullOrUndefined from '../core/isNullOrUndefined';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './GenericPopupMenu.scss';
import './MenuWithHeader.css';
import PageKeys from '../core/PageKeys';
export default class GenericPopupMenu{
	constructor({model, className, title, hideOnClickedOff, propertyNameVisible, hasBlocker}){
		if(isNullOrUndefined(hasBlocker))
			hasBlocker = false;
		this._model = model;
		const disposes = [];
		this._disposes = disposes;
		this._hide = this._hide.bind(this);
		this._visibleChanged= this._visibleChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		const menuElement = E.div(className);
		menuElement.classList.add('generic-popup-menu');
		menuElement.classList.add('has-blocker');
		menuElement.classList.add('menu-with-header');
		this._menuElement = menuElement;
		if(hasBlocker){
			const blockerElement = (this._element = E.div('generic-popup-menu-blocker'));
			const shadeElement = E.div('shade');
			blockerElement.appendChild(shadeElement);
			blockerElement.appendChild(menuElement);
		}
		else{
			this._element = menuElement;
		}
		this._titleElement = E.div('title');
		this._titleElement.textContent = title;
		this._buttonClose = _createImageHoverButton(i('Close'), i('CloseHover'), 'button-close', ()=>this._propertyBindingVisible.set(false), disposes);
		this._headingElement = E.div('heading');
		this._headingElement.appendChild(this._titleElement);
		this._headingElement.appendChild(this._buttonClose);
		this._innerElement = E.div('inner');
		menuElement.appendChild(this._headingElement);
		menuElement.appendChild(this._innerElement);
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, isNullOrUndefined(propertyNameVisible)?'visible':propertyNameVisible, this._visibleChanged);
		if(hideOnClickedOff){
			this._clickedOffManager = new ClickedOffManager({element:menuElement,
				hide:this._hide});
		}
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._clickedOffManager?.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
	_hide(){
		this._propertyBindingVisible.set(false);
	}
	_visibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._element);
		if(this._disposeKeysRegistration)
			this._disposeKeysRegistration();
		if(value){
			const clickedOffHandle = this._clickedOffManager?.register();
			if(clickedOffHandle&&this._additionalElements)
				this._additionalElements.forEach(e=>clickedOffHandle.addAdditionalElement(e));
			this._disposeKeysRegistration = PageKeys.instance.registerSpecificKeyDown(27, this._hide);
		}
	}
}