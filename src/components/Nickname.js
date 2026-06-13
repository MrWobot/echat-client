import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../core/isNullOrUndefined';
import TextBox from '../tippler_ui/TextBox';
import './Nickname.css';
export default class Nickname{
	constructor({model, propertyName, value, prefix}){
		this.dispose = this.dispose.bind(this);
		this._valueChanged = this._valueChanged.bind(this);
		this._element = E.div('nickname');
		if(prefix)
		{
			this._prefixElement = E.div('prefix');
			this._prefixElement.textContent = prefix;
			this._element.appendChild(this._prefixElement);
		}
		this._valueElement = E.div('value');
		this._element.appendChild(this._valueElement);
		if(propertyName)
			PropertyBindingFactory.standard(this, model, propertyName, this._valueChanged);
		else
			this._valueChanged(value);
	}
	get element(){
		return this._element;
	}
	_valueChanged(value){
		const hasValue = (!isNullOrUndefined(value))&&(value!=='');
		if(hasValue){
			this._element.classList.add('has-value');
			this._valueElement.textContent = value;
		}else{
			this._element.classList.remove('has-value');
			this._valueElement.textContent = '';
		}
	}
	dispose(){
		this.myBindings?.dispose();
	}
}