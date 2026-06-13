import E from '../ui_core/E';
import eventEnable from '../core/eventEnable';
import './Snippets.css';
import TextBox from '../tippler_ui/TextBox';
import iconSearch from '../icons/Search.png';
import _createImageButton from '../ui_core/_createImageButton';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import SearchWindow from './SearchWindow';
export default class TextSearch{
	constructor({model, placeholder, propertyNameText}){
		this._disposes =[];
		if(!model)throw new Error('No model');
		this._model = model;
		this.dispose = this.dispose.bind(this);
		this._textBox = new TextBox({model, placeholder, propertyName:propertyNameText, methodNameOnEnter:'pressedEnter'});
		this._element = E.div('text-search');
		this._element.appendChild(this._textBox.element);
		this._buttonSearch = _createImageButton(iconSearch, 'button-search', this._model.clickedSearch, this._disposes);
		this._element.appendChild(this._buttonSearch);
		model.addEventListener('focusTextBox',
			()=>this._textBox.element.focus());
	}
	_latestSearchChanged(value){
		if(!value)return;
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._textBox.dispose();
		//this.myBindings.dispose();
	}
}