import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Button from '../../tippler_ui/Button';
import EmoticonsManager from '../../emoticons/EmoticonsManager';
import Emoticon from './Emoticon';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
export default class category{
	constructor({model}){
		this._model = model;
		this._expandedChanged = this._expandedChanged.bind(this);
		this._clickedEmoticon = this._clickedEmoticon.bind(this);
		this._element = E.div('category');
		const element = this._element;
		const titleElement = E.div('title');
		element.appendChild(titleElement);
		
		this._buttonToggleExpanded = new Button({
			model, 
			img:i('DownArrow'), 
			imgHovering:i('DownArrowHovering'), 
			imgToggled:i('UpArrow'), 
			imgHoveringToggled:i('UpArrowHovering'), 
			className:'button-toggle-expanded', 
			propertyNameToggled:'expanded',
			click:model.toggleExpanded, 
			text:model.title});
		titleElement.appendChild(this._buttonToggleExpanded.getElement());
		this._entriesElement = E.div('entries');
		element.appendChild(this._entriesElement);
		const clicked = this._clickedEmoticon;
		const entries = EmoticonsManager.instance.forCategory(model.category);
		entries.forEach(e=>{
			const view = new Emoticon({model:e, clicked});
			this._entriesElement.appendChild(view.element);
		});
		PropertyBindingFactory.standard(this, model, 'expanded', this._expandedChanged);
	}
	get element(){
		return this._element;
	}
	_expandedChanged(value){
		_addElseRemoveClass(value, 'expanded', this._element);
	}
	_clickedEmoticon(model){
		this._model.pickedEmoticon(model);
	}
}