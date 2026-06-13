import i from '../ui_core/i';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory'; 
import _createImageHoverButton  from '../ui_core/_createImageHoverButton';
import isNullOrUndefined  from '../core/isNullOrUndefined';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import TextBox  from '../tippler_ui/TextBox';
import Button  from '../tippler_ui/Button';
import './SelectionField.scss';
export default class SelectionField{
	constructor({model, placeholder, getSelectedText}){
		this._getSelectedText=getSelectedText;
		const disposes = (this._disposes = []);
		this._selectedChanged = this._selectedChanged.bind(this);
		this._clearSearchVisibleChanged = this._clearSearchVisibleChanged.bind(this);
		this._textBox = new TextBox({
			placeholder, 
			propertyName:'searchString', model});
		disposes.push(model.addEventListener('focusSearch', 
			()=>setTimeout(()=>this._textBox.element.focus(), 0)));
		this._clearButton = _createImageHoverButton(
			i('Close'), i('CloseHover'), 'clear-button',
			model.clearSearch, disposes, true);
		this._element = E.div('selection-field');
		this._selectedElement = E.div('selected');
		const textElement = this._textBox.element;
		this._element.appendChild(textElement);
		this._element.appendChild(this._selectedElement);
		this._element.appendChild(this._clearButton);
		
		textElement.addEventListener('keyup', this._showSearch);
		this._selectedElement.addEventListener('mousedown', model.clickedSelected);
		this._textBox.element.addEventListener('mousedown', model.clickedTextBox);
		this._bindingSelected = PropertyBindingFactory.standard(this, model, 'selected', this._selectedChanged);
		PropertyBindingFactory.standard(this, model, 'clearSearchVisible', this._clearSearchVisibleChanged);
	}
	get element(){
		return this._element;
	}
	_clearSearchVisibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._clearButton);
	}
	_selectedChanged(value){//[/]
		if(value===this._currentSelected)return;
		_addElseRemoveClass(value, 'has-selected', this._element);
		this._selectedElement.textContent =this._getSelectedText(value);
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
		this._textBox.dispose();
	}
}