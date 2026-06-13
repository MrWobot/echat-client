import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './AccountButton.css';
export default class Properties {
    constructor(properties) {
		this.clear = this.clear.bind(this);
		this.set = this.set.bind(this);
		this._element = E.div('properties');
		if(properties)
			this.set(properties);
	}
	clear(){
		this._element.textContent ='';
	}
	set(properties){
		this.clear();
		properties.forEach(property=>{
			const {key, value, className}=property;
			const propertyElement = E.div('property');
			const keyElement = E.div('key');
			const valueElement = E.div('value');
			if(className)
				propertyElement.classList.add(className);
			propertyElement.appendChild(keyElement);
			propertyElement.appendChild(valueElement);
			this._element.appendChild(propertyElement);
			keyElement.textContent = String(key);
			valueElement.textContent=String(value);
		});
	}
	get element(){
		return this._element;
	}
}