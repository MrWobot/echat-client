import _createTextButton from '../ui_core/_createTextButton';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './PermissionsWarning.css';
const defaultText='Click to grant permissions required for the app to function properly!';
export default class PermissionsWarning{
    constructor({model, propertyNameVisible, methodNameClick}) {
		this._disposes = [];
		this._visibleChanged = this._visibleChanged.bind(this);
		this._handleClick = this._handleClick.bind(this);
		this._callback = model[methodNameClick];
		this._element = _createTextButton({className:'permissions-warning', callback:this._handleClick,
			disposes:this._disposes, useMouseDown:true, text:defaultText});
		PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
	}
	get element(){
		return this._element;
	}
	_visibleChanged(value){
		if(value)
			this._element.classList.add('visible');
		else
			this._element.classList.remove('visible');
	}
	_handleClick(){
		this._element.innerHTML=`${defaultText}.<br/> You may need to do this manually Settings => Apps => FilesRelay => Permissions => Photo's and videos/ Music and audio`;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}