import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import OrderedItems from '../../tippler_ui/OrderedItems';
import KeyCode from '../../enums/KeyCode';
import ClickedOffManager from '../../ui_core/ClickedOffManager';
import './EntriesSearch.scss';
export default class EntriesSearch{
	constructor({model, propertyNameVisible, title, createEntry}){
		this._model = model;
		this._createEntry = createEntry;
		this._visibleChanged = this._visibleChanged.bind(this);
		this._positionChanged = this._positionChanged.bind(this);
		this._handleKeyDown = this._handleKeyDown.bind(this);
		this._entriesChanged= this._entriesChanged.bind(this);
		
		const element = (this._element = E.div('entries-search'));
		const titleElement = E.div('title');
		titleElement.textContent = title;
		const entriesElement = (this._entriesElement = E.div('entries'));
		const noneElement = E.div('none');
		noneElement.textContent='None matching';
		[titleElement, entriesElement, noneElement]
			.forEach(e=>this._element.appendChild(e));
		this._orderedItems = new OrderedItems({
			element:entriesElement, 
			model,
			propertyNameItems:'entries', 
			createView:this._createEntry
		});
		this._clickedOffManager = new ClickedOffManager({element,
				hide:model.hide});
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
		PropertyBindingFactory.standard(this, model, 'position', this._positionChanged);
		PropertyBindingFactory.standard(this, model, 'entries', this._entriesChanged);
	}
	get element(){
		return this._element;
	}
	_visibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._element);
		document.body.removeEventListener('keydown', this._handleKeyDown);
		if(value){
			this._clickedOffManager.register();
			document.body.addEventListener('keydown', this._handleKeyDown);
			return;
		}
		this._clickedOffManager.dispose();
	}
	_positionChanged(value){
		if(isNullOrUndefined(value))return;
		const {bottom, top, left, width, maxHeight}=value;
		this._element.style.bottom=bottom?`${bottom}px`:'auto';
		this._element.style.top=top?`${top}px`:'auto';
		this._element.style.left=`${left}px`;
		this._element.style.width=`${width}px`;
		this._element.style.maxHeight=maxHeight?`${maxHeight}px`:'auto';
	}
	_handleKeyDown(e){
		e=e||window.event;
		if (e.keyCode === 13){
			this._model.enter();
			e.preventDefault();
		}
		switch(e.keyCode)
		{
			case KeyCode.ARROW_UP:
				this._model.up();
				e.preventDefault();
				break;
			case KeyCode.ARROW_DOWN:
				this._model.down();
				e.preventDefault();
				break;
		}
	}
	_entriesChanged(value){
		const hasNoEntries = isNullOrUndefined(value)||value.length<1;
		_addElseRemoveClass(!hasNoEntries, 'has-entries', this._element);
		_addElseRemoveClass(hasNoEntries, 'has-no-entries', this._element);
	}
}