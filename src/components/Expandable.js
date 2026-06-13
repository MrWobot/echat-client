import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../core/isNullOrUndefined';
import LoopBreak from '../core/LoopBreak';
import E from '../ui_core/E';
import _createImageButton from '../ui_core/_createImageButton';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import './Expandable.css';
export default class Expandable{
    constructor({model, className, propertyNameExpanded, propertyNameTitle, expandOnClickTab, title, 
		expandIcon, expandIconHover, collapseIcon, collapseIconHover}) {
		const disposes =[];
		this._disposes = disposes;
		this._expandableChanged = this._expandableChanged.bind(this);
		this._toggleExpanded = this._toggleExpanded.bind(this);
		this._titleChanged = this._titleChanged.bind(this);
		this._expand = this._expand.bind(this);
		this._collapse = this._collapse.bind(this);
		this.dispose = this.dispose.bind(this);
		this._loopBreakSendError= new LoopBreak();
		this._outerElement = E.div('expandable');
		if(className){
			if(Array.isArray(className))
				className.forEach(c=>this._outerElement.classList.add(c));
			else
				this._outerElement.classList.add(className);
		}
		this._tabElement = E.div('tab');
		this._innerElement = E.div('inner');
		this._outerElement.appendChild(this._tabElement);
		this._outerElement.appendChild(this._innerElement);
		this._titleElement = E.div('title');
		if(expandIconHover)
			this._buttonExpand = _createImageHoverButton(expandIcon, expandIconHover, 'button-expand', this._expand, disposes);
		else
			this._buttonExpand = _createImageButton(expandIcon, 'button-expand', this._expand, disposes);
		if(collapseIconHover)
			this._buttonCollapse = _createImageHoverButton(collapseIcon, collapseIconHover, 'button-collapse', this._collapse, disposes);
		else
			this._buttonCollapse = _createImageButton(collapseIcon, 'button-collapse', this._collapse, disposes);
		if(expandOnClickTab!==false)
			this._tabElement.addEventListener('click', this._toggleExpanded);
		this._tabElement.appendChild(this._titleElement);
		this._tabElement.appendChild(this._buttonExpand);
		this._tabElement.appendChild(this._buttonCollapse);
		this._propertyBindingExpanded = PropertyBindingFactory.standard(this, model, propertyNameExpanded, this._expandableChanged);
		if(title){
			this._titleElement.textContent = title;
		}
		else{
			if(isNullOrUndefined(propertyNameTitle))
				throw new Error('neither title or propertyNameTitle provided');
			if(model.bindingsHandler.has(propertyNameTitle))
				this._propertyBindingTitle = PropertyBindingFactory.standard(this, model, propertyNameTitle, this._titleChanged);
			else
				this._titleElement.textContent = model[propertyNameTitle];
		}
	}
	get outerElement(){
		return this._outerElement;
	}
	get tabElement(){
		return this._tabElement;
	}
	get innerElement(){
		return this._innerElement;
	}
	_expandableChanged(value){
		if(value)
		{
			this._outerElement.classList.add('expanded');
			this._outerElement.classList.remove('collapsed');
		}
		else
		{
			this._outerElement.classList.remove('expanded');
			this._outerElement.classList.add('collapsed');
		}
	}
	_titleChanged(value){
		this._titleElement.textContent = isNullOrUndefined(value)?'':value;
	}
	_expand(){
		if(this._loopBreakSendError.trigger())return;
		this._propertyBindingExpanded.set(true);
	}
	_collapse(){
		if(this._loopBreakSendError.trigger())return;
		this._propertyBindingExpanded.set(false);
	}
	_toggleExpanded(){
		if(this._loopBreakSendError.trigger())return;
		this._propertyBindingExpanded.set(!this._propertyBindingExpanded.get());
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
}