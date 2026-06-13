import i from '../ui_core/i';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import _dynamicIcon from '../ui_core/_dynamicIcon';
import isNullOrUndefined from '../core/isNullOrUndefined';
import TextBox from '../tippler_ui/TextBox';
import spinner1 from '../components/spinners/spinner1';
import PasteFieldStatus from '../enums/PasteFieldStatus';
import './PasteField.css';
export default class PasteField{
	constructor({model, propertyName, propertyNameValid, placeholder}){
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this._validChanged = this._validChanged.bind(this);
		this._element = E.div('paste-field');
		this._textBox = new TextBox({className:'value', placeholder, 
			propertyName, model});
		this._textElement = this._textBox.element;
		this._textElement.spellcheck = false;
		this._element.appendChild(this._textBox.element);
		this._textElement.addEventListener("focus", (event) => {
			this._element.classList.add('focus');
		});
		this._textElement.addEventListener("blur", (event) => {
			this._element.classList.remove('focus');
		});
		this._tickElement = _dynamicIcon('tick', 'TickWhite', disposes);
		this._crossElement = _dynamicIcon('cross', 'CrossWhite', disposes);
		this._spinner = new Spinner({});
		this._element.appendChild(this._spinner.element);
		this._element.appendChild(this._tickElement);
		this._element.appendChild(this._crossElement);
		PropertyBindingFactory.standard(this, model, propertyNameValid, this._validChanged);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._textBox.dispose();
		this.myBindings?.dispose();
	}
	_validChanged(value){
		let newCssClass = value===PasteFieldStatus.None
			?null
			:(value===PasteFieldStatus.Valid
				?'valid'
				:(value===PasteFieldStatus.Loading
					?'loading'
					:'invalid'));
		if(newCssClass===this._currentCssClass)return;
		this._element.classList.remove(this._currentCssClass);
		this._currentCssClass = newCssClass;
		if(newCssClass)
			this._element.classList.add(newCssClass);
	}
}