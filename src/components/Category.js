import E from '../ui_core/E';
import isNullOrUndefined from '../core/isNullOrUndefined';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './Category.css';
export default class Category{
	constructor({name, cssClass, model, propertyNameVisible, children}){
		this._children = children;
		this.dispose = this.dispose.bind(this);
		this._element = E.div('category');
		if(cssClass)
			this._element.classList.add(cssClass);
		this._titleElement = E.div('title');
		this._titleElement.innerHTML = name;
		this._childrenElement = E.div('children');
		this._element.appendChild(this._titleElement);
		this._element.appendChild(this._childrenElement);
		let nChildren =0;
		children.forEach(child=>{
			if(isNullOrUndefined(child))return;
			this._childrenElement.appendChild(child.element);
			nChildren++;
		});
		if(propertyNameVisible){
			this._visibleChanged = this._visibleChanged.bind(this);
			PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
		}
		this._element.classList.add(nChildren>1?'multiple-children':'single-child');
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._children.forEach(child=>child.dispose());
	}
	_visibleChanged(value){
		if(value){
			this._element.classList.add('visible');
			this._element.classList.remove('not-visible');
			return;
		}
		this._element.classList.add('not-visible');
		this._element.classList.remove('visible');
	}
}