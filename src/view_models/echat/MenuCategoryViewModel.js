import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
export default class MenuCategoryViewModel{
	constructor({childGroup, value, text, clickedCategory, getParentCategory}){
		this._childGroup = childGroup;
		if(isNullOrUndefined(childGroup)&&isNullOrUndefined(value))
			throw new Error(`No value for text "${text}"`);
		this._value = value;
		this._text = text;
		this._clickedCategory = clickedCategory;
		this._getParentCategory = getParentCategory;
		this.clicked = this.clicked.bind(this);
	}
	get parent(){
		return this._getParentCategory?this._getParentCategory():null;
	}
	get text(){
		return this._text;
	}
	get value(){
		return this._value;
	}
	get childGroup(){
		return this._childGroup;
	}
	clicked(){
		this._clickedCategory(this);
	}
}